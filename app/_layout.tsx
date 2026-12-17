import { QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { queryClient } from "@/api/query";
import { useAuth } from "@/auth/store";
import { useT } from "@/i18n";
import { colors } from "@/theme";
import { Loading } from "@/ui";

/** Providers, and the login gate: signed out → login screen only; signed in → the app. */
export default function RootLayout() {
  const status = useAuth((s) => s.status);
  const restore = useAuth((s) => s.restore);
  const t = useT();

  useEffect(() => {
    restore();
  }, [restore]);

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="dark" />
        {status === "checking" ? (
          <Loading />
        ) : (
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.canvas },
              headerTintColor: colors.ink,
              headerBackTitle: t("Back"),
            }}
          >
            <Stack.Protected guard={status === "signedIn"}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="search" options={{ headerShown: true, title: t("Search") }} />
              <Stack.Screen name="notifications" options={{ headerShown: true, title: t("Notifications") }} />
            </Stack.Protected>
            <Stack.Protected guard={status === "signedOut"}>
              <Stack.Screen name="(auth)/login" />
            </Stack.Protected>
          </Stack>
        )}
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
