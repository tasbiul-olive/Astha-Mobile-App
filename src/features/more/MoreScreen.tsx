import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "@/auth/store";
import { useLangStore, useT, type Lang } from "@/i18n";
import { colors, space, text } from "@/theme";
import { Button, Card, Row } from "@/ui";

export function MoreScreen() {
  const t = useT();
  const { user, logout } = useAuth();
  const { lang, setLang } = useLangStore();
  const router = useRouter();
  const isAdmin = user?.role === "ADMIN";
  const initials = (user?.name ?? "?")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");

  return (
    <SafeAreaView style={s.screen} edges={["top"]}>
      <ScrollView contentContainerStyle={s.content}>
        <Text style={[text.title, { fontSize: 24 }]}>{t("More")}</Text>
        <Card style={s.profile}>
          <View style={s.avatar}>
            <Text style={s.avatarText}>{initials}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[text.row, { fontSize: 15 }]}>{user?.name}</Text>
            <Text style={text.sub}>
              {t(user?.role === "ADMIN" ? "Admin" : "Staff")} · {user?.email}
            </Text>
          </View>
        </Card>
        {isAdmin ? (
          <Card>
            <Row title={t("Reports")} sub={t("Sales, costs, profit, win and loss, VAT and AIT")} onPress={() => router.push("/reports")} />
            <Row title={t("Suppliers")} sub={t("Who you owe, and their bills")} onPress={() => router.push("/suppliers")} last />
          </Card>
        ) : null}
        <Text style={text.label}>{t("Language")}</Text>
        <View style={s.segment} accessibilityRole="radiogroup">
          {(["en", "bn"] as Lang[]).map((l) => (
            <View key={l} style={{ flex: 1 }}>
              <Button small kind={lang === l ? "solid" : "ghost"} label={l === "en" ? "English" : "বাংলা"} onPress={() => setLang(l)} />
            </View>
          ))}
        </View>
        <View style={{ marginTop: space.xl }}>
          <Button kind="danger" icon="log-out-outline" label={t("Log out")} onPress={logout} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: space.lg, gap: space.md },
  profile: { flexDirection: "row", alignItems: "center", gap: space.md, padding: 14 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.brand, alignItems: "center", justifyContent: "center" },
  avatarText: { color: colors.white, fontWeight: "700", fontSize: 16 },
  segment: { flexDirection: "row", gap: space.sm },
});
