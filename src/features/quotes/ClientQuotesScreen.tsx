import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import type { QuoteFilter } from "@/api/types";
import { useT } from "@/i18n";
import { call, whatsapp } from "@/lib/contact";
import { colors, space, text } from "@/theme";
import { Button, Empty, ErrorView, Loading } from "@/ui";
import { QuoteCard } from "./QuoteCard";
import { useQuoteList } from "./use-quotes";

/** One client's quotations, newest first, with call, WhatsApp and a new quotation for them. */
export function ClientQuotesScreen() {
  const t = useT();
  const router = useRouter();
  const { clientId, status } = useLocalSearchParams<{ clientId: string; status?: QuoteFilter }>();
  const q = useQuoteList(status ?? "ALL", clientId);
  const client = q.data?.pages[0]?.client;
  const items = q.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <View style={s.screen}>
      <Stack.Screen options={{ title: client?.name ?? t("Quotations") }} />
      {q.isPending ? (
        <Loading />
      ) : q.isError ? (
        <ErrorView error={q.error} onRetry={() => q.refetch()} retryLabel={t("Try again")} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(x) => x.id}
          contentContainerStyle={s.list}
          refreshControl={<RefreshControl refreshing={q.isRefetching} onRefresh={() => void q.refetch()} colors={[colors.brand]} />}
          onEndReached={() => q.hasNextPage && !q.isFetchingNextPage && q.fetchNextPage()}
          ListHeaderComponent={
            <View style={{ gap: space.md, marginBottom: space.sm }}>
              {client ? (
                <Text style={text.sub}>
                  {[client.contactName, client.phone, client.winRate !== null ? t("win rate {n}%", { n: client.winRate }) : ""].filter(Boolean).join(" · ")}
                </Text>
              ) : null}
              <View style={s.actions}>
                {client?.phone ? (
                  <>
                    <View style={{ flex: 1 }}>
                      <Button small kind="ghost" icon="call-outline" label={t("Call")} onPress={() => call(client.phone!)} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Button small kind="ghost" icon="logo-whatsapp" label="WhatsApp" onPress={() => whatsapp(client.phone!)} />
                    </View>
                  </>
                ) : null}
              </View>
              <Button kind="outline" icon="add" label={t("New quotation for this client")} onPress={() => router.push({ pathname: "/quotations/new", params: { clientId } })} />
            </View>
          }
          ListEmptyComponent={<Empty message={t("No quotations here yet")} />}
          renderItem={({ item }) => <QuoteCard q={item} />}
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  list: { padding: space.lg, gap: space.sm, paddingBottom: 40 },
  actions: { flexDirection: "row", gap: space.sm },
});
