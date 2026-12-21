import { useRouter } from "expo-router";
import { type ReactElement, useState } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from "react-native";
import type { ExpenseRow } from "@/api/types";
import { useT } from "@/i18n";
import { formatBdt, formatBdtShort } from "@/lib/money";
import { colors, radius, space, text } from "@/theme";
import { Empty, ErrorView, Loading, StatTile } from "@/ui";
import { Chip, ChipRow } from "@/ui/forms";
import { shortDate } from "../money/money-logic";
import { expenseSub, expenseTitle } from "./costs-logic";
import { type CostKind, useCostsSummary, useExpenses } from "./use-costs";

type Filter = "all" | "job" | "overhead" | "unpaid";
const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "job", label: "Job costs" },
  { key: "overhead", label: "Overhead" },
  { key: "unpaid", label: "Unpaid only" },
];

/** The Money tab's Costs view (admins only): tiles, then expenses newest first, 30 at a time. */
export function Costs({ head, onRefresh }: { head: ReactElement; onRefresh: () => void }) {
  const t = useT();
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("all");
  const [typed, setTyped] = useState("");
  const [q, setQ] = useState("");
  const kind: CostKind = filter === "job" || filter === "overhead" ? filter : "";
  const summary = useCostsSummary();
  const list = useExpenses(kind, filter === "unpaid", q);
  const rows = list.data?.pages.flatMap((p) => p.items) ?? [];
  const sum = summary.data;
  const filtered = filter !== "all" || !!q;

  return (
    <FlatList
      data={list.isSuccess ? rows : []}
      keyExtractor={(e) => e.id}
      contentContainerStyle={s.list}
      ListHeaderComponent={
        <View style={{ gap: space.md }}>
          {head}
          {summary.isError ? (
            <ErrorView error={summary.error} onRetry={() => void summary.refetch()} retryLabel={t("Try again")} />
          ) : sum ? (
            <>
              <View style={s.tiles}>
                <StatTile label={t("This month")} value={formatBdtShort(sum.thisMonth)} />
                <StatTile label={t("This year ({year})", { year: sum.year })} value={formatBdtShort(sum.thisYear)} />
              </View>
              <Pressable onPress={() => router.push("/suppliers")} accessibilityRole="button" style={({ pressed }) => [s.owe, pressed && { opacity: 0.7 }]}>
                <View style={{ flex: 1 }}>
                  <Text style={text.label}>{t("You owe suppliers")}</Text>
                  <Text style={[text.heading, sum.owedToSuppliers > 0 && { color: colors.danger }]}>{formatBdt(sum.owedToSuppliers)}</Text>
                </View>
                <Text style={text.sub}>{sum.suppliersOwing === 1 ? t("1 supplier with dues") : t("{n} suppliers with dues", { n: sum.suppliersOwing })}</Text>
              </Pressable>
            </>
          ) : null}
          <ChipRow>
            {FILTERS.map((f) => (
              <Chip key={f.key} label={t(f.label)} on={filter === f.key} onPress={() => setFilter(f.key)} />
            ))}
          </ChipRow>
          <TextInput
            value={typed}
            onChangeText={setTyped}
            onSubmitEditing={() => setQ(typed.trim())}
            returnKeyType="search"
            placeholder={t("What, bill no, supplier or job")}
            placeholderTextColor={colors.muted}
            accessibilityLabel={t("Search expenses")}
            style={s.search}
          />
        </View>
      }
      ListEmptyComponent={
        list.isPending ? (
          <Loading />
        ) : list.isError ? (
          <ErrorView error={list.error} onRetry={() => void list.refetch()} retryLabel={t("Try again")} />
        ) : (
          <Empty message={t(filtered ? "No expenses match" : "No expenses yet")} />
        )
      }
      ListFooterComponent={list.isFetchingNextPage ? <Loading /> : undefined}
      onEndReached={() => {
        if (list.hasNextPage && !list.isFetchingNextPage) void list.fetchNextPage();
      }}
      onEndReachedThreshold={0.4}
      refreshControl={
        <RefreshControl
          refreshing={list.isRefetching && !list.isFetchingNextPage}
          onRefresh={() => {
            onRefresh();
            void summary.refetch();
            void list.refetch();
          }}
          colors={[colors.brand]}
        />
      }
      renderItem={({ item }) => <ExpenseCard e={item} />}
    />
  );
}

export function ExpenseCard({ e }: { e: ExpenseRow }) {
  const t = useT();
  const router = useRouter();
  const unpaid = e.unpaid > 0.009;
  return (
    <Pressable onPress={() => router.push({ pathname: "/expenses/[id]", params: { id: e.id } })} accessibilityRole="button" style={({ pressed }) => [s.card, pressed && { opacity: 0.7 }]}>
      <View style={s.top}>
        <Text style={[text.row, { fontSize: 15, flex: 1 }]} numberOfLines={2}>
          {expenseTitle(e)}
        </Text>
        <Text style={[text.row, { fontSize: 15 }]}>{formatBdt(e.amount)}</Text>
      </View>
      <View style={s.top}>
        <Text style={[text.sub, { flex: 1 }]} numberOfLines={1}>
          {expenseSub(e, t)}
        </Text>
        <Text style={[text.sub, { fontWeight: "700", color: unpaid ? colors.danger : colors.brand }]}>{unpaid ? t("{v} unpaid", { v: formatBdt(e.unpaid) }) : t("Paid")}</Text>
      </View>
      <Text style={[text.sub, { marginTop: 2 }]} numberOfLines={1}>
        {shortDate(e.dateISO)} · {e.supplier?.name ?? "—"} · {e.workOrder?.title ?? t("Overhead")}
      </Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  list: { padding: space.lg, gap: space.sm, paddingBottom: 110 },
  tiles: { flexDirection: "row", gap: space.sm },
  owe: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: radius.lg, padding: 14, flexDirection: "row", alignItems: "center", gap: space.sm },
  search: { height: 44, borderWidth: 1, borderColor: colors.field, borderRadius: radius.sm, backgroundColor: colors.white, paddingHorizontal: 12, fontSize: 15, color: colors.ink },
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: radius.lg, padding: 14 },
  top: { flexDirection: "row", alignItems: "center", gap: space.sm },
});
