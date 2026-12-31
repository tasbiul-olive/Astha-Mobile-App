import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import * as Device from "expo-device";
import { AndroidImportance } from "expo-notifications";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { endpoints } from "@/api";
import { useAuth } from "@/auth/store";
import { useLangStore } from "@/i18n";
import { translate } from "@/i18n/translate";
import { needsSending, type AlertsResult, type SentDevice } from "./push-logic";

type PushPrefs = {
  /** null: the alerts screen hasn't been answered on this phone yet. */
  wanted: boolean | null;
  /** What the website last got for this phone. */
  sent: SentDevice | null;
};

/** The phone's alerts choice, kept between launches. */
export const usePushPrefs = create<PushPrefs>()(
  persist(() => ({ wanted: null, sent: null }) as PushPrefs, { name: "astha-push", storage: createJSONStorage(() => AsyncStorage) }),
);

/** The Android channel all alerts go in (the website sends channelId "alerts"). */
export async function makeChannel() {
  if (Platform.OS !== "android") return;
  const lang = useLangStore.getState().lang;
  await Notifications.setNotificationChannelAsync("alerts", {
    name: translate(lang, "Alerts"),
    importance: AndroidImportance.HIGH,
    lightColor: "#17733f",
  });
}

/** The EAS project id the push token belongs to (app.json extra.eas.projectId, set when the Expo project is linked). */
const projectId = (): string | undefined =>
  (Constants.expoConfig?.extra as { eas?: { projectId?: string } } | undefined)?.eas?.projectId ?? Constants.easConfig?.projectId;

type Got = { token: string } | { result: AlertsResult };

async function getToken(ask: boolean): Promise<Got> {
  if (!Device.isDevice) return { result: "unsupported" };
  await makeChannel();
  let perm = await Notifications.getPermissionsAsync();
  if (!perm.granted && ask && perm.canAskAgain) perm = await Notifications.requestPermissionsAsync();
  if (!perm.granted) return { result: "denied" };
  const id = projectId();
  if (!id) return { result: "unsupported" };
  try {
    return { token: (await Notifications.getExpoPushTokenAsync({ projectId: id })).data };
  } catch {
    // No Google Play services, or no network for the token.
    return { result: "error" };
  }
}

/** Sends the token and language when they changed since the last time. */
async function sendDevice(token: string, force = false): Promise<AlertsResult> {
  const user = useAuth.getState().user;
  if (!user) return "error";
  const now: SentDevice = { userId: user.id, token, lang: useLangStore.getState().lang };
  if (!force && !needsSending(usePushPrefs.getState().sent, now)) return "on";
  try {
    await endpoints.setDevice({ pushToken: token, language: now.lang });
    usePushPrefs.setState({ sent: now });
    return "on";
  } catch {
    return "error";
  }
}

/** "Turn on" on the alerts screen or the switch: asks the system if needed, then tells the website. */
export async function turnOnAlerts(): Promise<AlertsResult> {
  const got = await getToken(true);
  if ("result" in got) {
    // Refused in the phone's settings: the switch shows off. Other failures leave the choice as it was.
    if (got.result === "denied") usePushPrefs.setState({ wanted: false });
    return got.result;
  }
  usePushPrefs.setState({ wanted: true });
  return sendDevice(got.token, true);
}

/** "Not now" on the alerts screen. */
export const declineAlerts = () => usePushPrefs.setState({ wanted: false });

/** The switch off: the website stops sending to this phone (it treats "" as off). */
export async function turnOffAlerts(): Promise<AlertsResult> {
  try {
    await endpoints.setDevice({ pushToken: "", language: useLangStore.getState().lang });
    usePushPrefs.setState({ wanted: false, sent: null });
    return "off";
  } catch {
    return "error";
  }
}

/**
 * After login, at launch, when the language or the token changes: when alerts are wanted and
 * allowed, makes sure the website has this phone's token and language. Never asks the system.
 */
export async function syncAlerts() {
  if (usePushPrefs.getState().wanted !== true || useAuth.getState().status !== "signedIn") return;
  const got = await getToken(false);
  if ("token" in got) await sendDevice(got.token);
}

/**
 * Signed out (logout, or the website signed this phone out): the website no longer has a token
 * for this phone, so the next login sends it again.
 */
useAuth.subscribe((s, prev) => {
  if (s.status === "signedOut" && prev.status === "signedIn") usePushPrefs.setState({ sent: null });
});
