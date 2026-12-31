import { useMutation } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { type ReactElement, useEffect, useState } from "react";
import { Alert, FlatList, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { endpoints } from "@/api";
import { errorMessage } from "@/api/client";
import { refreshMoney } from "@/api/query";
import type { BillDue, ChequeRow, ChequeStatus, ChequeTab, PaymentRow, PaymentType } from "@/api/types";
import { useT } from "@/i18n";
import { formatBdt } from "@/lib/money";
import { colors, radius, space, text } from "@/theme";
import { Button, Empty, ErrorView, IconButton, Loading, OfflineBar, StatTile } from "@/ui";
import { Badge, Chip, ChipRow, Fab, type Tone } from "@/ui/forms";
import { CHEQUE_STATUS, MOVE_LABEL, PAYMENT_METHOD_LABEL, PAYMENT_TYPE_LABEL, chequeStatusLine, localISO, overdueDays, shortDate } from "./money-logic";
import { Costs } from "../costs/CostsList";
import { type MoneyView, useBillsDue, useCheques, useIsAdmin, useMoneySummary, useMoneyView, usePayments, usePrefetchFormOptions } from "./use-money";

const VIEWS: { key: MoneyView; label: string; admin?: boolean }[] = [
  { key: "payments", label: "Payments" },
  { key: "cheques", label: "Cheques" },
  { key: "bills", label: "Bills due" },
  { key: "costs", label: "Costs", admin: true },
];
const TYPES: { key: "" | PaymentType; label: string }[] = [
  { key: "", label: "Everything" },
  { key: "ADVANCE", label: "Advance" },
  { key: "BILL", label: "Bill payment" },
  { key: "SECURITY_RETURN", label: "Retention returned" },
];
const CHEQUE_TABS: { key: ChequeTab; label: string }[] = [
  { key: "WAITING", label: "To deposit" },
  { key: "DEPOSITED", label: "In bank" },
  { key: "CLEARED", label: "Cleared" },
  { key: "BOUNCED", label: "Bounced or returned" },
  { key: "ALL", label: "All" },
];
const TAB_KEYS = CHEQUE_TABS.map((c) => c.key) as string[];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const toneColor = (tone: Tone) => (tone === "red" ? colors.danger : tone === "amber" ? colors.amber : tone === "green" ? colors.brand : colors.muted);

/** The Money tab: this month's money, then payments, cheques or bills still due. */
export function MoneyScreen() {
  const t = useT();
  const router = useRouter();
  const isAdmin = useIsAdmin();
  const params = useLocalSearchParams<{ view?: string; tab?: string; highlight?: string }>();
  const { view: kept, setView } = useMoneyView();
  // Costs is for admins; a user who is no longer an admin goes back to Payments.
  const view: MoneyView = kept === "costs" && !isAdmin ? "payments" : kept;
  const summary = useMoneySummary();
  usePrefetchFormOptions(isAdmin);

  // A link (Today, search, the bell) can open a list and a cheque; it sets the kept choice once.
  useEffect(() => {
    const store = useMoneyView.getState();
    if (params.view === "payments" || params.view === "cheques" || params.view === "bills" || params.view === "costs") store.setView(params.view);
    if (params.tab && TAB_KEYS.includes(params.tab)) store.setChequeTab(params.tab as ChequeTab);
  }, [params.view, params.tab]);

  const month = summary.data ? MONTHS[+summary.data.monthStartISO.slice(5, 7) - 1] : undefined;

  const head = (
    <View style={{ gap: space.md }}>
      <View style={s.header}>
        <View style={{ flex: 1 }}>
          <Text style={[text.title, { fontSize: 24 }]}>{t("Money")}</Text>
          {month ? <Text style={text.sub}>{t(month)}</Text> : null}
        </View>
        {isAdmin && view === "costs" ? <Button small kind="outline" icon="people-outline" label={t("Suppliers")} onPress={() => router.push("/suppliers")} /> : null}
        {isAdmin ? <IconButton icon="business-outline" label={t("Cash and bank")} onPress={() => router.push("/cash")} /> : null}
      </View>
      {summary.isError ? (
        <ErrorView error={summary.error} onRetry={() => void summary.refetch()} retryLabel={t("Try again")} />
      ) : summary.data ? (
        <>
          <View style={{ flexDirection: "row", gap: space.sm }}>
            <StatTile dark label={t("Received this month")} value={formatBdt(summary.data.receivedThisMonth)} />
            <View style={{ flex: 1 }}>
              <StatTile label={t("Still to collect")} value={formatBdt(summary.data.toCollect)} />
              {summary.data.overdueBills ? <Text style={[text.sub, { color: colors.danger, marginTop: 4 }]}>{t("{n} overdue", { n: summary.data.overdueBills })}</Text> : null}
            </View>
          </View>
          {summary.data.outlook ? (
            <Pressable onPress={() => router.push("/cash")} accessibilityRole="button" style={s.outlook}>
              <Text style={[text.body, { flex: 1 }]}>
                {t("Next 30 days: {in} in, {out} out", { in: formatBdt(summary.data.outlook.moneyIn), out: formatBdt(summary.data.outlook.moneyOut) })}
              </Text>
            </Pressable>
          ) : null}
        </>
      ) : null}
      <ChipRow>
        {VIEWS.filter((v) => !v.admin || isAdmin).map((v) => (
          <Chip key={v.key} label={t(v.label)} on={view === v.key} onPress={() => setView(v.key)} />
        ))}
      </ChipRow>
    </View>
  );

  return (
    <SafeAreaView style={s.screen} edges={["top"]}>
      <OfflineBar />
      {view === "payments" ? (
        <Payments head={head} onRefresh={() => void summary.refetch()} />
      ) : view === "cheques" ? (
        <Cheques head={head} highlight={params.highlight} onRefresh={() => void summary.refetch()} />
      ) : view === "costs" ? (
        <Costs head={head} onRefresh={() => void summary.refetch()} />
      ) : (
        <Bills head={head} onRefresh={() => void summary.refetch()} />
      )}
      {view === "costs" ? (
        <Fab icon="receipt-outline" label={t("Add a cost")} onPress={() => router.push("/expenses/new")} />
      ) : (
        <Fab icon="cash-outline" label={t("Got paid")} onPress={() => router.push("/payments/new")} />
      )}
    </SafeAreaView>
  );
}

function Payments({ head, onRefresh }: { head: ReactElement; onRefresh: () => void }) {
  const t = useT();
  const [type, setType] = useState<"" | PaymentType>("");
  const [typed, setTyped] = useState("");
  const [q, setQ] = useState("");
  const list = usePayments(type, q);
  const rows = list.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <FlatList
      data={list.isSuccess ? rows : []}
      keyExtractor={(p) => p.id}
      contentContainerStyle={s.list}
      ListHeaderComponent={
        <View style={{ gap: space.md }}>
          {head}
          <ChipRow>
            {TYPES.map((x) => (
              <Chip key={x.key || "all"} label={t(x.label)} on={type === x.key} onPress={() => setType(x.key)} />
            ))}
          </ChipRow>
          <TextInput
            value={typed}
            onChangeText={setTyped}
            onSubmitEditing={() => setQ(typed.trim())}
            returnKeyType="search"
            placeholder={t("Client, job, PO or cheque number")}
            placeholderTextColor={colors.muted}
            accessibilityLabel={t("Search payments")}
            style={s.search}
          />
        </View>
      }
      ListEmptyComponent={
        list.isPending ? <Loading /> : list.isError ? <ErrorView error={list.error} onRetry={() => void list.refetch()} retryLabel={t("Try again")} /> : <Empty message={t("No payments yet")} />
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
            void list.refetch();
          }}
          colors={[colors.brand]}
        />
      }
      renderItem={({ item }) => <PaymentCard p={item} />}
    />
  );
}

export function paymentFor(p: Pick<PaymentRow, "type" | "invoice">, t: (k: string) => string) {
  return p.type === "BILL" && p.invoice ? `${t("Bill payment")} · ${p.invoice.invoiceNo}` : t(PAYMENT_TYPE_LABEL[p.type]);
}

function PaymentCard({ p }: { p: PaymentRow }) {
  const t = useT();
  const router = useRouter();
  const keptBack = p.vatDeducted + p.aitDeducted + p.retentionHeld > 0;
  return (
    <Pressable onPress={() => router.push({ pathname: "/payments/[id]", params: { id: p.id } })} accessibilityRole="button" style={({ pressed }) => [s.card, pressed && { opacity: 0.7 }]}>
      <View style={s.top}>
        <Text style={[text.row, { fontSize: 15, flex: 1 }]} numberOfLines={1}>
          {p.client.name}
        </Text>
        <Text style={[text.row, { fontSize: 15 }]}>{formatBdt(p.grossAmount)}</Text>
      </View>
      <View style={s.top}>
        <Text style={[text.sub, { flex: 1 }]} numberOfLines={1}>
          {paymentFor(p, t)} · {t(PAYMENT_METHOD_LABEL[p.method])}
          {p.reference ? ` ${p.reference}` : ""}
        </Text>
        {keptBack ? <Text style={text.sub}>{t("net {v}", { v: formatBdt(p.netReceived) })}</Text> : null}
      </View>
      <Text style={[text.sub, { marginTop: 2 }]}>{shortDate(p.dateISO)}</Text>
    </Pressable>
  );
}

function Cheques({ head, highlight, onRefresh }: { head: ReactElement; highlight?: string; onRefresh: () => void }) {
  const t = useT();
  const router = useRouter();
  const { chequeTab, setChequeTab } = useMoneyView();
  const list = useCheques(chequeTab, highlight);

  return (
    <FlatList
      data={list.data?.items ?? []}
      keyExtractor={(c) => c.id}
      contentContainerStyle={s.list}
      ListHeaderComponent={
        <View style={{ gap: space.md }}>
          {head}
          {list.data ? (
            <Text style={text.body}>{t("In hand: {v} in {n} cheques", { v: formatBdt(list.data.inHand.amount), n: list.data.inHand.count })}</Text>
          ) : null}
          <ChipRow>
            {CHEQUE_TABS.map((c) => (
              <Chip key={c.key} label={list.data && c.key !== "ALL" ? `${t(c.label)} ${list.data.counts[c.key]}` : t(c.label)} on={chequeTab === c.key} onPress={() => setChequeTab(c.key)} />
            ))}
          </ChipRow>
          <View style={{ alignItems: "flex-start" }}>
            <Button small kind="outline" icon="add" label={t("Add cheque")} onPress={() => router.push("/cheques/new")} />
          </View>
        </View>
      }
      ListEmptyComponent={
        list.isPending ? <Loading /> : list.isError ? <ErrorView error={list.error} onRetry={() => void list.refetch()} retryLabel={t("Try again")} /> : <Empty message={t(chequeTab === "WAITING" ? "No cheques to deposit" : "No cheques here")} />
      }
      refreshControl={
        <RefreshControl
          refreshing={list.isRefetching}
          onRefresh={() => {
            onRefresh();
            void list.refetch();
          }}
          colors={[colors.brand]}
        />
      }
      renderItem={({ item }) => <ChequeCard c={item} marked={item.id === highlight} />}
    />
  );
}

function ChequeCard({ c, marked }: { c: ChequeRow; marked: boolean }) {
  const t = useT();
  const router = useRouter();
  const today = localISO();
  const line = chequeStatusLine(c, today, t);
  const status = CHEQUE_STATUS[c.status];

  const move = useMutation({
    mutationFn: (to: ChequeStatus) => endpoints.setChequeStatus(c.id, to, today),
    onSuccess: () => refreshMoney(),
    onError: (e) => Alert.alert(t("Not changed"), errorMessage(e)),
  });

  const recordPayment = () => router.push({ pathname: "/payments/new", params: { chequeId: c.id } });

  const onMove = (to: ChequeStatus) => {
    if (to === "CLEARED" && !c.paymentId) return recordPayment();
    if (to === "BOUNCED" || to === "RETURNED") {
      const title = to === "BOUNCED" ? t("Mark this cheque bounced?") : t("Mark this cheque returned?");
      const body = c.paymentId ? t("Its payment will be taken back and the bill will show as due again.") : undefined;
      Alert.alert(title, body, [
        { text: t("Cancel"), style: "cancel" },
        { text: t(MOVE_LABEL[to]), style: "destructive", onPress: () => move.mutate(to) },
      ]);
      return;
    }
    move.mutate(to);
  };

  return (
    <View style={[s.card, marked && { borderColor: colors.brand, borderWidth: 2 }]}>
      <View style={s.top}>
        <Text style={[text.row, { fontSize: 15, flex: 1 }]} numberOfLines={1}>
          {c.bank} · {c.chequeNo}
        </Text>
        <Badge label={t(status.label)} tone={status.tone} />
      </View>
      <Text style={[text.sub, { marginTop: 2 }]} numberOfLines={1}>
        {c.client.name}
        {c.workOrder ? ` · ${c.workOrder.number} ${c.workOrder.title}` : ""}
      </Text>
      <View style={[s.top, { marginTop: 6 }]}>
        <Text style={[text.row, { fontSize: 16, flex: 1 }]}>{formatBdt(c.amount)}</Text>
        <Text style={text.sub}>
          {t("Dated {d}", { d: shortDate(c.chequeDateISO) })} · {t("got {d}", { d: shortDate(c.receivedDateISO) })}
        </Text>
      </View>
      <Text style={[text.sub, { marginTop: 4, color: toneColor(line.tone) }]}>{line.text}</Text>
      {c.next.length || (c.status === "CLEARED" && !c.paymentId) ? (
        <View style={s.moves}>
          {c.status === "CLEARED" && !c.paymentId ? <Button small label={t("Record payment")} onPress={recordPayment} /> : null}
          {c.next.map((to) => (
            <Button key={to} small kind={to === "BOUNCED" || to === "RETURNED" ? "danger" : "outline"} label={t(MOVE_LABEL[to])} busy={move.isPending && move.variables === to} disabled={move.isPending} onPress={() => onMove(to)} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

function Bills({ head, onRefresh }: { head: ReactElement; onRefresh: () => void }) {
  const t = useT();
  const list = useBillsDue();
  return (
    <FlatList
      data={list.data?.items ?? []}
      keyExtractor={(b) => b.id}
      contentContainerStyle={s.list}
      ListHeaderComponent={head}
      ListEmptyComponent={
        list.isPending ? <Loading /> : list.isError ? <ErrorView error={list.error} onRetry={() => void list.refetch()} retryLabel={t("Try again")} /> : <Empty message={t("Nothing is due on sent bills")} />
      }
      refreshControl={
        <RefreshControl
          refreshing={list.isRefetching}
          onRefresh={() => {
            onRefresh();
            void list.refetch();
          }}
          colors={[colors.brand]}
        />
      }
      renderItem={({ item }) => <BillCard b={item} />}
    />
  );
}

function BillCard({ b }: { b: BillDue }) {
  const t = useT();
  const router = useRouter();
  const late = b.overdue ? overdueDays(b.overdueFromISO, localISO()) : 0;
  return (
    <Pressable onPress={() => router.push({ pathname: "/jobs/[id]", params: { id: b.workOrderId } })} accessibilityRole="button" style={({ pressed }) => [s.card, pressed && { opacity: 0.7 }]}>
      <View style={s.top}>
        <Text style={[text.row, { fontSize: 15, flex: 1 }]} numberOfLines={1}>
          {b.invoiceNo} · {b.client}
        </Text>
        <Text style={[text.row, { fontSize: 15 }]}>{formatBdt(b.balance)}</Text>
      </View>
      <Text style={[text.sub, { marginTop: 2 }]} numberOfLines={1}>
        {b.job}
      </Text>
      <View style={[s.top, { marginTop: 8 }]}>
        <Text style={[text.sub, { flex: 1, color: b.overdue ? colors.danger : colors.muted }]}>
          {b.overdue ? t("overdue {n} days", { n: late }) : b.dueISO ? t("due {d}", { d: shortDate(b.dueISO) }) : t("billed {d}", { d: shortDate(b.dateISO) })}
        </Text>
        <Button small label={t("Got paid")} onPress={() => router.push({ pathname: "/payments/new", params: { workOrderId: b.workOrderId, invoiceId: b.id } })} />
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  header: { flexDirection: "row", alignItems: "center", gap: space.sm },
  list: { padding: space.lg, gap: space.sm, paddingBottom: 110 },
  outlook: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: radius.lg, padding: 12, flexDirection: "row" },
  search: { height: 44, borderWidth: 1, borderColor: colors.field, borderRadius: radius.sm, backgroundColor: colors.white, paddingHorizontal: 12, fontSize: 15, color: colors.ink },
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: radius.lg, padding: 14 },
  top: { flexDirection: "row", alignItems: "center", gap: space.sm },
  moves: { flexDirection: "row", flexWrap: "wrap", gap: space.sm, marginTop: 10 },
});
