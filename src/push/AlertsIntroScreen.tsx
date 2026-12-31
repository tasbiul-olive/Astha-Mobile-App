import Ionicons from "@expo/vector-icons/Ionicons";
import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { useT } from "@/i18n";
import { colors, space, text } from "@/theme";
import { Button } from "@/ui";
import { RESULT_MESSAGE } from "./push-logic";
import { declineAlerts, turnOnAlerts } from "./register";

/** Shown once after the first login on a phone. The system is asked only after "Turn on". */
export function AlertsIntroScreen() {
  const t = useT();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const done = () => (router.canGoBack() ? router.back() : router.replace("/"));

  const turnOn = async () => {
    setBusy(true);
    const result = await turnOnAlerts();
    setBusy(false);
    const message = RESULT_MESSAGE[result];
    if (message) Alert.alert(t("Alerts"), t(message), [{ text: t("Done"), onPress: done }]);
    else done();
  };

  return (
    <View style={s.screen}>
      <Stack.Screen options={{ headerShown: false, gestureEnabled: false }} />
      <View style={s.body}>
        <View style={s.icon}>
          <Ionicons name="notifications" size={34} color={colors.white} />
        </View>
        <Text style={[text.title, { textAlign: "center" }]}>{t("Get alerts on this phone?")}</Text>
        <Text style={[text.body, { textAlign: "center", color: colors.muted }]}>{t("Payments, cheques, approvals and deadlines, as they happen.")}</Text>
        <Text style={[text.sub, { textAlign: "center" }]}>{t("You can change this later in Notifications.")}</Text>
      </View>
      <View style={s.buttons}>
        <Button label={t("Turn on")} busy={busy} onPress={turnOn} />
        <Button
          kind="ghost"
          label={t("Not now")}
          onPress={() => {
            declineAlerts();
            done();
          }}
        />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas, padding: space.xl, justifyContent: "space-between" },
  body: { flex: 1, alignItems: "center", justifyContent: "center", gap: space.md },
  icon: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.brand, alignItems: "center", justifyContent: "center", marginBottom: space.sm },
  buttons: { gap: space.sm, paddingBottom: space.lg },
});
