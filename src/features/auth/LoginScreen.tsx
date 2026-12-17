import { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { errorMessage } from "@/api/client";
import { useAuth } from "@/auth/store";
import { useLangStore, useT } from "@/i18n";
import { colors, space, text } from "@/theme";
import { Button } from "@/ui";

export function LoginScreen() {
  const t = useT();
  const { lang, setLang } = useLangStore();
  const login = useAuth((s) => s.login);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      await login(email, password); // the root layout switches to the tabs
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={s.screen}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
          <View style={{ alignItems: "flex-end" }}>
            <Button small kind="ghost" icon="language" label={lang === "bn" ? "English" : "বাংলা"} onPress={() => setLang(lang === "bn" ? "en" : "bn")} />
          </View>
          <View style={s.brand}>
            <View style={s.logo}>
              <Text style={s.logoText}>A</Text>
            </View>
            <Text style={[text.title, { fontSize: 24 }]}>Astha Business Manager</Text>
            <Text style={[text.body, { color: colors.muted }]}>{t("Quotations, jobs and money in your pocket")}</Text>
          </View>

          <Text style={text.label}>{t("Email")}</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            textContentType="username"
            returnKeyType="next"
            editable={!busy}
            style={s.input}
            accessibilityLabel={t("Email")}
          />
          <Text style={[text.label, { marginTop: space.md }]}>{t("Password")}</Text>
          <View style={[s.input, s.passwordBox]}>
            <TextInput
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!show}
              autoComplete="password"
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={submit}
              editable={!busy}
              style={s.passwordInput}
              accessibilityLabel={t("Password")}
            />
            <Pressable onPress={() => setShow(!show)} hitSlop={8} accessibilityRole="button">
              <Text style={s.show}>{t(show ? "Hide" : "Show")}</Text>
            </Pressable>
          </View>

          {error ? <Text style={s.error}>{error}</Text> : null}
          <View style={{ marginTop: space.xl, gap: space.md }}>
            <Button label={t("Log in")} onPress={submit} busy={busy} disabled={!email || !password} />
            <Button label={t("Continue with Google")} kind="ghost" onPress={() => Alert.alert(t("Continue with Google"), t("Google login comes in the next update. Use your email and password for now."))} />
            <Pressable onPress={() => Alert.alert(t("Forgot password?"), t("Reset your password on the website."))} style={{ alignSelf: "center", padding: 10 }} accessibilityRole="button">
              <Text style={s.link}>{t("Forgot password?")}</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: space.xl, paddingTop: space.lg, flexGrow: 1 },
  brand: { alignItems: "center", gap: 8, marginTop: 40, marginBottom: 32 },
  logo: { width: 72, height: 72, borderRadius: 20, backgroundColor: colors.brand, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  logoText: { color: colors.white, fontSize: 34, fontWeight: "700" },
  input: { height: 48, borderWidth: 1, borderColor: colors.field, borderRadius: 12, backgroundColor: colors.white, paddingHorizontal: space.md, fontSize: 16, color: colors.ink, marginTop: 4 },
  passwordBox: { flexDirection: "row", alignItems: "center", gap: space.sm },
  passwordInput: { flex: 1, fontSize: 16, color: colors.ink, height: 46 },
  show: { color: colors.brand, fontWeight: "600", fontSize: 13 },
  error: { color: colors.danger, marginTop: space.md, fontSize: 14 },
  link: { color: colors.brand, fontWeight: "600", fontSize: 14 },
});

