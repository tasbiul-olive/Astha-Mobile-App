import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { queryClient } from "@/api/query";
import { useAuth } from "@/auth/store";
import { useT } from "@/i18n";
import { watchNetwork } from "@/offline/online";
import { CACHE_VERSION, KEEP_MS, keepQuery, persister } from "@/offline/persist";
import { startOutbox } from "@/offline/sender";
import { PushListener } from "@/push/PushListener";
import { colors } from "@/theme";
import { Loading } from "@/ui";

// The network state feeds TanStack Query and the offline bar; saved-offline items send by themselves.
watchNetwork();
startOutbox();

/**
 * Providers, and the login gate: signed out → login screen only; signed in → the app.
 * Every signed-in screen must be listed inside the first Stack.Protected, or it is not guarded.
 */
export default function RootLayout() {
  const status = useAuth((s) => s.status);
  const restore = useAuth((s) => s.restore);
  const t = useT();

  useEffect(() => {
    restore();
  }, [restore]);

  return (
    <SafeAreaProvider>
      {/* The last data loaded is kept on the phone for 7 days (src/offline/persist.ts). */}
      <PersistQueryClientProvider
        client={queryClient}
        persistOptions={{ persister, maxAge: KEEP_MS, buster: CACHE_VERSION, dehydrateOptions: { shouldDehydrateQuery: keepQuery } }}
      >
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
              <Stack.Screen name="quotations/client/[clientId]" options={{ headerShown: true, title: t("Quotations") }} />
              <Stack.Screen name="quotations/new" options={{ headerShown: true, title: t("New quotation") }} />
              <Stack.Screen name="quotations/[id]/index" options={{ headerShown: true, title: t("Quotation") }} />
              <Stack.Screen name="quotations/[id]/edit" options={{ headerShown: true, title: t("Change quotation") }} />
              <Stack.Screen name="jobs/[id]/index" options={{ headerShown: true, title: t("Work order") }} />
              <Stack.Screen name="jobs/[id]/challan" options={{ headerShown: true, title: t("New challan") }} />
              <Stack.Screen name="jobs/[id]/bill" options={{ headerShown: true, title: t("New bill") }} />
              <Stack.Screen name="payments/new" options={{ headerShown: true, title: t("Record payment") }} />
              <Stack.Screen name="payments/[id]" options={{ headerShown: true, title: t("Payment") }} />
              <Stack.Screen name="cheques/new" options={{ headerShown: true, title: t("Add cheque") }} />
              <Stack.Screen name="cash" options={{ headerShown: true, title: t("Cash and bank") }} />
              <Stack.Screen name="expenses/new" options={{ headerShown: true, title: t("Add a cost") }} />
              <Stack.Screen name="expenses/pay" options={{ headerShown: true, title: t("Pay a supplier") }} />
              <Stack.Screen name="expenses/[id]" options={{ headerShown: true, title: t("Expense") }} />
              <Stack.Screen name="suppliers/index" options={{ headerShown: true, title: t("Suppliers") }} />
              <Stack.Screen name="suppliers/new" options={{ headerShown: true, title: t("New supplier") }} />
              <Stack.Screen name="suppliers/[id]" options={{ headerShown: true, title: t("Supplier") }} />
              <Stack.Screen name="reports" options={{ headerShown: true, title: t("Reports") }} />
              <Stack.Screen name="outbox" options={{ headerShown: true, title: t("Waiting to send") }} />
              <Stack.Screen name="alerts-intro" options={{ headerShown: false, presentation: "modal" }} />
            </Stack.Protected>
            <Stack.Protected guard={status === "signedOut"}>
              <Stack.Screen name="(auth)/login" />
            </Stack.Protected>
          </Stack>
        )}
        {status === "signedIn" ? <PushListener /> : null}
      </PersistQueryClientProvider>
    </SafeAreaProvider>
  );
}
