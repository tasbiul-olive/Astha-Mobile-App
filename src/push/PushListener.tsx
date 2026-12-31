import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { endpoints } from "@/api";
import { qk, queryClient } from "@/api/query";
import { useAuth } from "@/auth/store";
import { useLangStore } from "@/i18n";
import { openHref } from "@/lib/open-href";
import { noticeOf } from "./push-logic";
import { makeChannel, syncAlerts, usePushPrefs } from "./register";

// An alert that arrives while the app is open shows as a banner too, and the bell refreshes.
Notifications.setNotificationHandler({
  handleNotification: async () => {
    void queryClient.invalidateQueries({ queryKey: qk.notifications });
    void queryClient.invalidateQueries({ queryKey: qk.me });
    return { shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false };
  },
});

/**
 * Alerts while signed in: opens the record of a tapped alert (from a closed app too) and marks its
 * notice read; keeps the website's copy of this phone's token and language current; shows the
 * alerts screen once after the first login on this phone.
 */
export function PushListener() {
  const router = useRouter();
  const signedIn = useAuth((s) => s.status === "signedIn");
  const lang = useLangStore((s) => s.lang);
  const wanted = usePushPrefs((s) => s.wanted);
  const response = Notifications.useLastNotificationResponse();
  const handled = useRef<string | null>(null);

  // A tapped alert, once per alert, only when signed in.
  useEffect(() => {
    if (!signedIn || !response || response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
    const id = response.notification.request.identifier;
    if (handled.current === id) return;
    handled.current = id;
    Notifications.clearLastNotificationResponse();
    const { noticeId, href } = noticeOf(response.notification.request.content.data);
    if (noticeId) {
      endpoints
        .markRead([noticeId])
        .then(() => {
          void queryClient.invalidateQueries({ queryKey: qk.notifications });
          void queryClient.invalidateQueries({ queryKey: qk.me });
        })
        .catch(() => {});
    }
    if (href) openHref(router, href);
    else router.push("/notifications");
  }, [signedIn, response, router]);

  // Token and language on the website: at sign-in, at launch and when the language changes.
  useEffect(() => {
    if (!signedIn) return;
    void makeChannel();
    void syncAlerts();
  }, [signedIn, lang, wanted]);

  // A new token (the system can change it): send it again.
  useEffect(() => {
    const sub = Notifications.addPushTokenListener(() => void syncAlerts());
    return () => sub.remove();
  }, []);

  // The alerts screen, once per phone, after the first login (once the saved choice has loaded).
  const [hydrated, setHydrated] = useState(usePushPrefs.persist.hasHydrated());
  useEffect(() => usePushPrefs.persist.onFinishHydration(() => setHydrated(true)), []);
  useEffect(() => {
    if (signedIn && hydrated && wanted === null) router.push("/alerts-intro");
  }, [signedIn, hydrated, wanted, router]);

  return null;
}
