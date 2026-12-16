import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useT } from "@/i18n";
import { colors, space, text } from "@/theme";

/** Stand-in for a tab until its phase is built. */
export function PhaseScreen({ title, phase }: { title: string; phase: number }) {
  const t = useT();
  return (
    <SafeAreaView style={s.screen} edges={["top"]}>
      <Text style={[text.title, { fontSize: 24, padding: space.lg }]}>{t(title)}</Text>
      <View style={s.center}>
        <Text style={[text.body, { color: colors.muted }]}>{t("Coming in phase {n}", { n: phase })}</Text>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
});
