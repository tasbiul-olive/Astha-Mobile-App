import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { ClientQuoteGroup, QuoteFilter } from "@/api/types";
import { useT } from "@/i18n";
import { formatBdtShort } from "@/lib/money";
import { colors, space, text } from "@/theme";
import { Button, Empty, ErrorView, IconButton, Loading, OfflineBar } from "@/ui";
import { Badge, Chip, ChipRow, Fab } from "@/ui/forms";
import { QuoteCard } from "./QuoteCard";
import { FILTERS } from "./status";
import { useQuoteList, useQuotesByClient } from "./use-quotes";

/** Quotes tab: by client (default) or every quotation, with status chips. */
export function QuotesScreen() {
  const t = useT();
  const router = useRouter();
  const [view, setView] = useState<"client" | "all">("client");
  const [status, setStatus] = useState<QuoteFilter>("ALL");
  const byClient = useQuotesByClient(status);
  const counts = byClient.data?.counts;

  return (
    <SafeAreaView style={s.screen} edges={["top"]}>
      <OfflineBar />
      <View style={s.header}>
        <View style={{ flex: 1 }}>
          <Text style={[text.title, { fontSize: 24 }]}>{t("Quotations")}</Text>
          {counts ? <Text style={text.sub}>{t("{n} quotations · {w} waiting for approval", { n: counts.ALL, w: counts.WAITING })}</Text> : null}
        </View>
        <IconButton icon="search" label={t("Search")} onPress={() => router.push("/search")} />
      </View>
      <View style={s.controls}>
        <View style={s.segment}>
          <Button small kind={view === "client" ? "solid" : "ghost"} label={t("By client")} onPress={() => setView("client")} />
          <Button small kind={view === "all" ? "solid" : "ghost"} label={t("All quotations")} onPress={() => setView("all")} />
        </View>
        <ChipRow>
          {FILTERS.map((f) => (
            <Chip
              key={f.key}
              label={counts ? `${t(f.label)} ${counts[f.key]}` : t(f.label)}
              on={status === f.key}
              tone={f.key === "WAITING" ? colors.amber : undefined}
              onPress={() => setStatus(f.key)}
            />
          ))}
        </ChipRow>
      </View>
      {view === "client" ? <ByClient status={status} /> : <AllQuotes status={status} />}
      <Fab label={t("New quotation")} onPress={() => router.push("/quotations/new")} />
    </SafeAreaView>
  );
}

function ByClient({ status }: { status: QuoteFilter }) {
  const t = useT();
  const q = useQuotesByClient(status);
  if (q.isPending) return <Loading />;
  if (q.isError) return <ErrorView error={q.error} onRetry={() => q.refetch()} retryLabel={t("Try again")} />;
  if (!q.data.clients.length) return <Empty message={t("No quotations here yet")} />;
  return (
    <FlatList
      data={q.data.clients}
      keyExtractor={(c) => c.clientId}
      contentContainerStyle={s.list}
      refreshControl={<RefreshControl refreshing={q.isRefetching} onRefresh={() => q.refetch()} colors={[colors.brand]} />}
      ItemSeparatorComponent={() => <View style={s.sep} />}
      renderItem={({ item }) => <ClientRow g={item} status={status} />}
    />
  );
}

function ClientRow({ g, status }: { g: ClientQuoteGroup; status: QuoteFilter }) {
  const t = useT();
  const router = useRouter();
  const initials = g.clientName
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");
  const parts = [t("{n} quotations", { n: g.count }), g.won ? t("{n} won", { n: g.won }) : "", g.sent ? t("{n} sent", { n: g.sent }) : ""].filter(Boolean);
  return (
    <Pressable
      onPress={() => router.push({ pathname: "/quotations/client/[clientId]", params: { clientId: g.clientId, status } })}
      accessibilityRole="button"
      style={({ pressed }) => [s.client, pressed && { opacity: 0.7 }]}
    >
      <View style={s.avatar}>
        <Text style={s.avatarText}>{initials}</Text>
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={[text.row, { fontSize: 15 }]}>{g.clientName}</Text>
        <Text style={text.sub}>{parts.join(" · ")}</Text>
        {g.waiting ? <Badge label={t("Waiting for approval")} tone="amber" /> : g.expiring ? <Badge label={t("Expires this week")} tone="red" /> : null}
      </View>
      <Text style={s.amount}>{formatBdtShort(g.total)}</Text>
      <Ionicons name="chevron-forward" size={18} color={colors.muted} />
    </Pressable>
  );
}

function AllQuotes({ status }: { status: QuoteFilter }) {
  const t = useT();
  const q = useQuoteList(status);
  if (q.isPending) return <Loading />;
  if (q.isError) return <ErrorView error={q.error} onRetry={() => q.refetch()} retryLabel={t("Try again")} />;
  const items = q.data.pages.flatMap((p) => p.items);
  if (!items.length) return <Empty message={t("No quotations here yet")} />;
  return (
    <FlatList
      data={items}
      keyExtractor={(x) => x.id}
      contentContainerStyle={[s.list, { gap: space.sm }]}
      refreshControl={<RefreshControl refreshing={q.isRefetching} onRefresh={() => q.refetch()} colors={[colors.brand]} />}
      onEndReached={() => q.hasNextPage && !q.isFetchingNextPage && q.fetchNextPage()}
      onEndReachedThreshold={0.4}
      renderItem={({ item }) => <QuoteCard q={item} showClient />}
    />
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  header: { flexDirection: "row", alignItems: "center", gap: space.sm, paddingHorizontal: space.lg, paddingTop: space.lg, paddingBottom: space.sm },
  controls: { paddingHorizontal: space.lg, gap: space.sm, paddingBottom: space.sm },
  segment: { flexDirection: "row", gap: space.sm },
  list: { padding: space.lg, paddingBottom: 100 },
  sep: { height: 1, backgroundColor: colors.lineSoft },
  client: { flexDirection: "row", alignItems: "center", gap: space.md, paddingVertical: space.md, backgroundColor: colors.canvas },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.brandTint, alignItems: "center", justifyContent: "center" },
  avatarText: { color: colors.brand, fontWeight: "700" },
  amount: { fontSize: 14, fontWeight: "700", color: colors.ink, fontVariant: ["tabular-nums"] },
});
