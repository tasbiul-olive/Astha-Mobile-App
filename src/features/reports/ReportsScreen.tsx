import { useQuery } from "@tanstack/react-query";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { type ReactElement, useEffect } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { create } from "zustand";
import { endpoints } from "@/api";
import { qk } from "@/api/query";
import type { ReportJob, YearReport } from "@/api/types";
import { useT } from "@/i18n";
import { formatBdt, formatBdtShort } from "@/lib/money";
import { openOnWeb } from "@/lib/open-web";
import { colors, radius, space, text } from "@/theme";
import { Button, Card, Empty, ErrorView, Loading, Row, StatTile } from "@/ui";
import { Chip, ChipRow } from "@/ui/forms";
import { toneColor } from "../money/MoneyScreen";
import { barHeights, marginTone, monthName, profitShare, rateGap, reportWebPath, yearLabel } from "./report-logic";

type Tab = "overview" | "jobs" | "winloss" | "tax";
const TABS: { key: Tab; label: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "jobs", label: "Profit by job" },
  { key: "winloss", label: "Win and loss" },
  { key: "tax", label: "VAT and AIT" },
];
const SALES = colors.brand;
const COSTS = colors.costBar;
const BAR = 120;

/** The tab and year chosen, kept while the app is open. Year 0 means this year. */
const useReportChoice = create<{ tab: Tab; year: number; fiscal: boolean; set: (p: Partial<{ tab: Tab; year: number; fiscal: boolean }>) => void }>()((set) => ({
  tab: "overview",
  year: 0,
  fiscal: false,
  set: (p) => set(p),
}));

/** One year's sales, costs and profit, profit by job, why quotations were lost, and VAT and AIT (admins). */
export function ReportsScreen() {
  const t = useT();
  const { tab, year, fiscal, set } = useReportChoice();
  // A link (/reports?year=2025&fy=1) chooses the year once.
  const params = useLocalSearchParams<{ year?: string; fy?: string }>();
  useEffect(() => {
    if (params.year && /^\d{4}$/.test(params.year)) useReportChoice.getState().set({ year: +params.year, fiscal: params.fy === "1" });
  }, [params.year, params.fy]);
  const q = useQuery({ queryKey: qk.report(year || undefined, fiscal), queryFn: () => endpoints.report(year || undefined, fiscal), placeholderData: (prev) => prev });
  const r = q.data;

  const head = (
    <View style={{ gap: space.md }}>
      <ChipRow>
        <Chip label={t("Jan–Dec")} on={!fiscal} onPress={() => set({ fiscal: false })} />
        <Chip label={t("Jul–Jun")} on={fiscal} onPress={() => set({ fiscal: true })} />
        {(r?.years ?? []).map((y) => (
          <Chip key={y} label={yearLabel(y, fiscal)} on={(r?.year ?? 0) === y} onPress={() => set({ year: y })} />
        ))}
      </ChipRow>
      <ChipRow>
        {TABS.map((x) => (
          <Chip key={x.key} label={t(x.label)} on={tab === x.key} onPress={() => set({ tab: x.key })} />
        ))}
      </ChipRow>
      {q.isError ? <ErrorView error={q.error} onRetry={() => void q.refetch()} retryLabel={t("Try again")} /> : null}
    </View>
  );

  return (
    <View style={s.screen}>
      <Stack.Screen options={{ title: t("Reports") }} />
      {!r ? (
        <View style={s.pad}>
          {head}
          {q.isPending ? <Loading /> : null}
        </View>
      ) : tab === "jobs" ? (
        <Jobs r={r} head={head} refreshing={q.isRefetching} onRefresh={() => void q.refetch()} />
      ) : (
        <FlatList
          data={[0]}
          keyExtractor={(x) => String(x)}
          contentContainerStyle={s.pad}
          refreshControl={<RefreshControl refreshing={q.isRefetching} onRefresh={() => void q.refetch()} colors={[colors.brand]} />}
          ListHeaderComponent={head}
          renderItem={() => (tab === "overview" ? <Overview r={r} /> : tab === "winloss" ? <WinLoss r={r} /> : <Tax r={r} />)}
        />
      )}
    </View>
  );
}

function WebLink({ r }: { r: YearReport }) {
  const t = useT();
  return <Button kind="outline" icon="open-outline" label={t("By client, By product and Excel are on the website")} onPress={() => void openOnWeb(reportWebPath(r.year, r.fiscal))} />;
}

function Overview({ r }: { r: YearReport }) {
  const t = useT();
  const x = r.overview.totals;
  const share = profitShare(x.profit, x.sales);
  const empty = !x.sales && !x.expenses && !x.collected && !x.quotesSent;
  const bars = barHeights(r.overview.months, BAR);
  return (
    <View style={s.gap}>
      <View style={s.tiles}>
        <StatTile label={t("Sales")} value={formatBdtShort(x.sales)} />
        <StatTile label={t("Collected")} value={formatBdtShort(x.collected)} />
      </View>
      <View style={s.tiles}>
        <StatTile label={t("Expenses")} value={formatBdtShort(x.expenses)} />
        <View style={{ flex: 1 }}>
          <StatTile dark label={t("Profit")} value={formatBdtShort(x.profit)} />
          <Text style={[text.sub, { marginTop: 4 }, x.profit < 0 && { color: colors.danger }]}>{share === null ? t("Sales minus expenses") : t("{pct}% of sales", { pct: share })}</Text>
        </View>
      </View>
      <Text style={text.sub}>{t("Sales are sent bills without VAT. Collected is money that reached the bank. Expenses are job costs and overhead.")}</Text>
      {empty ? (
        <Empty message={t("Nothing recorded in this year")} />
      ) : (
        <>
          <Card title={t("Sales and expenses by month")}>
            <View style={s.legend}>
              <View style={[s.dot, { backgroundColor: SALES }]} />
              <Text style={text.sub}>{t("Sales")}</Text>
              <View style={[s.dot, { backgroundColor: COSTS, marginLeft: space.md }]} />
              <Text style={text.sub}>{t("Expenses")}</Text>
            </View>
            <View style={s.chart}>
              {r.overview.months.map((m, i) => (
                <View
                  key={m.monthISO}
                  style={s.month}
                  accessible
                  accessibilityLabel={t("{month}: sales {s}, expenses {e}", { month: monthName(m.monthISO, t), s: formatBdt(m.sales), e: formatBdt(m.expenses) })}
                >
                  <View style={s.bars}>
                    <View style={[s.bar, { height: bars[i]!.sales, backgroundColor: SALES }]} />
                    <View style={[s.bar, { height: bars[i]!.expenses, backgroundColor: COSTS }]} />
                  </View>
                  <Text style={[text.sub, { fontSize: 10 }]} numberOfLines={1}>
                    {monthName(m.monthISO, t, true)}
                  </Text>
                </View>
              ))}
            </View>
          </Card>
          <Card title={t("By month")}>
            {r.overview.months.map((m) => (
              <Row
                key={m.monthISO}
                title={monthName(m.monthISO, t)}
                sub={t("Sales {s} · collected {c} · expenses {e}", { s: formatBdt(m.sales), c: formatBdt(m.collected), e: formatBdt(m.expenses) })}
                right={<Text style={[text.row, m.profit < 0 && { color: colors.danger }]}>{formatBdt(m.profit)}</Text>}
              />
            ))}
            <Row title={t("Total")} sub={t("Sales {s} · collected {c} · expenses {e}", { s: formatBdt(x.sales), c: formatBdt(x.collected), e: formatBdt(x.expenses) })} right={<Text style={[text.row, x.profit < 0 && { color: colors.danger }]}>{formatBdt(x.profit)}</Text>} last />
          </Card>
        </>
      )}
      <WebLink r={r} />
    </View>
  );
}

function Jobs({ r, head, refreshing, onRefresh }: { r: YearReport; head: ReactElement; refreshing: boolean; onRefresh: () => void }) {
  const t = useT();
  const j = r.jobs;
  return (
    <FlatList
      data={j.items}
      keyExtractor={(x) => x.id}
      contentContainerStyle={s.pad}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.brand]} />}
      ListHeaderComponent={
        <View style={s.gap}>
          {head}
          {j.count ? (
            <>
              <View style={s.tiles}>
                <StatTile label={t("Jobs")} value={String(j.count)} />
                <StatTile label={t("Profit on these jobs")} value={formatBdtShort(j.profit)} />
              </View>
              <View style={s.tiles}>
                <StatTile label={t("Below 10% margin")} value={String(j.lowMargin)} />
                <StatTile label={t("Jobs with no costs entered")} value={String(j.noCost)} />
              </View>
              <Text style={text.sub}>{t("Lowest margin first. Profit is billed amount (without VAT) minus all costs recorded on the job; before the first bill it uses the order value.")}</Text>
            </>
          ) : null}
        </View>
      }
      ListEmptyComponent={<Empty message={t("No jobs in this year")} />}
      ListFooterComponent={
        <View style={{ marginTop: space.md }}>
          <WebLink r={r} />
        </View>
      }
      renderItem={({ item }) => <JobCard j={item} />}
    />
  );
}

function JobCard({ j }: { j: ReportJob }) {
  const t = useT();
  const router = useRouter();
  const tone = toneColor(marginTone(j.margin));
  const sales = j.basis === "billed" ? j.billed : j.orderValue;
  return (
    <Pressable onPress={() => router.push({ pathname: "/jobs/[id]", params: { id: j.id } })} accessibilityRole="button" style={({ pressed }) => [s.card, pressed && { opacity: 0.7 }]}>
      <View style={s.top}>
        <Text style={[text.row, { fontSize: 15, flex: 1 }]} numberOfLines={1}>
          {j.number} · {j.client}
        </Text>
        <Text style={[text.row, { fontSize: 15, color: tone }]}>{j.margin === null ? "—" : `${j.margin}%`}</Text>
      </View>
      <Text style={text.sub} numberOfLines={1}>
        {j.title} · {t(j.stageLabel)}
      </Text>
      <View style={[s.top, { marginTop: 6 }]}>
        <Text style={[text.sub, { flex: 1 }]}>
          {j.basis === "order" ? t("Order value {v}", { v: formatBdt(sales) }) : t("Billed {v}", { v: formatBdt(sales) })} · {j.cost ? t("costs {v}", { v: formatBdt(j.cost) }) : t("none yet")}
        </Text>
        <Text style={[text.row, { color: tone }]}>{formatBdt(j.profit)}</Text>
      </View>
      {j.overPlan !== null ? (
        <Text style={[text.sub, { color: j.overPlan > 0 ? colors.danger : colors.brand }]}>
          {j.overPlan > 0 ? t("{amount} over plan", { amount: formatBdt(j.overPlan) }) : t("{amount} under plan", { amount: formatBdt(-j.overPlan) })}
        </Text>
      ) : null}
    </Pressable>
  );
}

function WinLoss({ r }: { r: YearReport }) {
  const t = useT();
  const router = useRouter();
  const w = r.winLoss;
  const top = Math.max(1, ...w.lossReasons.map((x) => x.count));
  return (
    <View style={s.gap}>
      <View style={s.tiles}>
        <View style={{ flex: 1 }}>
          <StatTile dark label={t("Win rate")} value={w.winRate === null ? "—" : `${w.winRate}%`} />
          <Text style={[text.sub, { marginTop: 4 }]}>{t("{won} won of {n} decided", { won: w.won, n: w.decided })}</Text>
        </View>
        <StatTile label={t("Lost or expired")} value={String(w.lostCount)} />
      </View>
      <StatTile label={t("Value lost")} value={formatBdtShort(w.lostValue)} />
      {w.lossReasons.length ? (
        <Card title={t("Why quotations were lost")}>
          {w.lossReasons.map((x, i) => (
            <View key={x.reason} style={[s.reason, i < w.lossReasons.length - 1 && s.line]}>
              <View style={s.top}>
                <Text style={[text.row, { flex: 1 }]}>{t(x.label)}</Text>
                <Text style={text.row}>{x.count}</Text>
                <Text style={text.sub}>{formatBdt(x.value)}</Text>
              </View>
              <View style={s.track}>
                <View style={[s.fill, { width: `${(x.count / top) * 100}%` }]} />
              </View>
            </View>
          ))}
        </Card>
      ) : (
        <Empty message={t("No lost quotations in this year")} />
      )}
      <Card title={t("Market rates: what others won at")}>
        {w.competitors.length ? (
          w.competitors.map((c, i) => {
            const gap = rateGap(c.yourRate, c.competitorRate);
            return (
              <Row
                key={c.quotationId}
                title={`${c.number} · ${c.item}`}
                sub={`${c.client} · ${t("won by {who}", { who: c.competitorName || "—" })} · ${t("their rate {a}, yours {b}", { a: formatBdt(c.competitorRate), b: c.yourRate === null ? "—" : formatBdt(c.yourRate) })}`}
                right={gap === null ? undefined : <Text style={[text.row, gap > 0 && { color: colors.danger }]}>{`${gap > 0 ? "+" : ""}${gap}%`}</Text>}
                onPress={() => router.push({ pathname: "/quotations/[id]", params: { id: c.quotationId } })}
                last={i === w.competitors.length - 1}
              />
            );
          })
        ) : (
          <Row title={t("When you mark a quotation Lost, add the winner's rate if you hear it. Over time this shows the market rate.")} last />
        )}
      </Card>
      <WebLink r={r} />
    </View>
  );
}

function Tax({ r }: { r: YearReport }) {
  const t = useT();
  const x = r.tax.totals;
  return (
    <View style={s.gap}>
      <View style={s.tiles}>
        <StatTile label={t("VAT on your bills")} value={formatBdtShort(x.vatBilled)} />
        <StatTile label={t("VAT deducted by clients (VDS)")} value={formatBdtShort(x.vatDeducted)} />
      </View>
      <View style={s.tiles}>
        <StatTile label={t("AIT deducted by clients")} value={formatBdtShort(x.aitDeducted)} />
        <StatTile label={t("Certificates to collect")} value={String(x.vdsPayments)} />
      </View>
      <Card title={t("By month")}>
        {r.tax.months.map((m) => (
          <Row
            key={m.monthISO}
            title={monthName(m.monthISO, t)}
            sub={t("VAT {v} · VDS {d} · AIT {a} · retention {k} · {n} certificates", { v: formatBdt(m.vatBilled), d: formatBdt(m.vatDeducted), a: formatBdt(m.aitDeducted), k: formatBdt(m.retentionHeld), n: m.vdsPayments })}
          />
        ))}
        <Row
          title={t("Total")}
          sub={t("VAT {v} · VDS {d} · AIT {a} · retention {k} · {n} certificates", { v: formatBdt(x.vatBilled), d: formatBdt(x.vatDeducted), a: formatBdt(x.aitDeducted), k: formatBdt(x.retentionHeld), n: x.vdsPayments })}
          last
        />
      </Card>
      <Text style={text.sub}>{t("VAT on bills is by bill date; deductions are by payment date. Keep each VDS and AIT certificate with your return. Ask your accountant how these apply to you.")}</Text>
      <WebLink r={r} />
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  pad: { padding: space.lg, gap: space.sm, paddingBottom: 40 },
  gap: { gap: space.md },
  tiles: { flexDirection: "row", gap: space.sm },
  legend: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, paddingTop: 4 },
  dot: { width: 10, height: 10, borderRadius: 2 },
  chart: { flexDirection: "row", alignItems: "flex-end", gap: 2, padding: 14, height: BAR + 44 },
  month: { flex: 1, alignItems: "center", gap: 4 },
  bars: { flexDirection: "row", alignItems: "flex-end", gap: 1, height: BAR },
  bar: { width: 7, borderTopLeftRadius: 2, borderTopRightRadius: 2 },
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: radius.lg, padding: 14 },
  top: { flexDirection: "row", alignItems: "center", gap: space.sm },
  reason: { paddingHorizontal: 14, paddingVertical: 10, gap: 6 },
  line: { borderBottomWidth: 1, borderBottomColor: colors.lineSoft },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.lineSoft, overflow: "hidden" },
  fill: { height: 8, borderRadius: 4, backgroundColor: colors.danger },
});
