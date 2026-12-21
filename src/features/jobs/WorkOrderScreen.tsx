import Ionicons from "@expo/vector-icons/Ionicons";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { type ComponentProps, useState } from "react";
import { Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { endpoints } from "@/api";
import { errorMessage } from "@/api/client";
import { qk, refreshSales } from "@/api/query";
import type { JobDetail, JobStep } from "@/api/types";
import { useT } from "@/i18n";
import { formatBdt, formatBdtShort } from "@/lib/money";
import { openOnWeb } from "@/lib/open-web";
import { colors, radius, space, text } from "@/theme";
import { Button, Card, ErrorView, Loading, Row, StatTile } from "@/ui";
import { Badge } from "@/ui/forms";
import { SendSheet } from "../send/SendSheet";
import { dayLabel } from "../quotes/status";
import { deadlineBadge, qty, useJob } from "./use-jobs";

export function WorkOrderScreen() {
  const t = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const job = useJob(id);
  return (
    <View style={s.screen}>
      <Stack.Screen options={{ title: job.data?.number ?? t("Work order") }} />
      {job.isPending ? (
        <Loading />
      ) : job.isError ? (
        <ErrorView error={job.error} onRetry={() => job.refetch()} retryLabel={t("Try again")} />
      ) : (
        <Detail j={job.data} refreshing={job.isRefetching} onRefresh={() => job.refetch()} />
      )}
    </View>
  );
}

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function Detail({ j, refreshing, onRefresh }: { j: JobDetail; refreshing: boolean; onRefresh: () => void }) {
  const t = useT();
  const router = useRouter();
  const client = useQueryClient();
  const [sendBill, setSendBill] = useState<string | null>(null);
  const due = deadlineBadge(j.deadline, t);
  const running = j.status === "RUNNING";

  // Ticking a step shows at once and is saved in the background; a failed save puts it back.
  const steps = useMutation({
    mutationFn: (next: JobStep[]) => endpoints.saveSteps(j.id, next),
    onMutate: async (next) => {
      await client.cancelQueries({ queryKey: qk.job(j.id) });
      const before = client.getQueryData<JobDetail>(qk.job(j.id));
      client.setQueryData<JobDetail>(qk.job(j.id), (old) => (old ? { ...old, steps: next } : old));
      return { before };
    },
    onError: (e, _n, ctx) => {
      if (ctx?.before) client.setQueryData(qk.job(j.id), ctx.before);
      Alert.alert(t("Not saved"), errorMessage(e));
    },
    onSettled: () => client.invalidateQueries({ queryKey: ["jobs", "list"] }),
  });
  const toggle = (i: number) => steps.mutate(j.steps.map((st, k) => (k === i ? { ...st, doneISO: st.doneISO ? null : today() } : st)));

  const status = useMutation({
    mutationFn: (to: "RUNNING" | "CLOSED" | "CANCELLED") => endpoints.setJobStatus(j.id, to),
    onSuccess: () => refreshSales(),
    onError: (e) => Alert.alert(t("Not saved"), errorMessage(e)),
  });
  const close = () =>
    Alert.alert(t("Close this job?"), t("Closed jobs leave the Running list. You can open it again."), [
      { text: t("Cancel"), style: "cancel" },
      { text: t("Close job"), onPress: () => status.mutate("CLOSED") },
    ]);

  return (
    <>
      <ScrollView contentContainerStyle={s.body} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.brand]} />}>
        <View>
          <Text style={text.sub}>
            {j.client.name}
            {j.woNumber ? ` · PO ${j.woNumber}` : ` · ${t("PO pending")}`}
          </Text>
          <Text style={[text.heading, { marginTop: 2 }]}>{j.title}</Text>
          <View style={{ flexDirection: "row", gap: 6, marginTop: 6 }}>
            <Badge label={t(j.stageLabel)} tone={j.stage === "PAID" ? "green" : j.stage === "BILLED" ? "blue" : "grey"} />
            {due ? <Badge label={due.label} tone={due.tone} /> : null}
          </View>
        </View>

        {running && j.deadline && j.deadline.days <= 3 && !j.challans.length ? (
          <View style={s.alert}>
            <Ionicons name="car-outline" size={20} color={colors.amber} />
            <Text style={[text.row, { flex: 1, color: colors.amber }]}>{t("Deliver by {d} · no challan yet", { d: dayLabel(j.deadline.dateISO) })}</Text>
            <Button small label={t("Challan")} onPress={() => router.push({ pathname: "/jobs/[id]/challan", params: { id: j.id } })} />
          </View>
        ) : null}

        <View style={s.tiles}>
          <StatTile label={t("Order value")} value={formatBdtShort(j.money.orderValue)} />
          <StatTile label={t("Advance received")} value={formatBdtShort(j.money.advanceReceived)} />
        </View>
        <View style={s.tiles}>
          <StatTile label={t("Billed")} value={formatBdtShort(j.money.billedTotal)} />
          <StatTile label={t("Due")} value={formatBdtShort(j.money.due)} />
        </View>
        {j.costs ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: space.sm }}>
            <Text style={[text.sub, { flex: 1 }]}>
              {t("Costs so far {a}", { a: formatBdt(j.costs.actual) })}
              {j.costs.planned !== null ? ` · ${t("planned {p}", { p: formatBdt(j.costs.planned) })}` : ""}
            </Text>
            <Button small kind="outline" icon="receipt-outline" label={t("Add a cost")} onPress={() => router.push({ pathname: "/expenses/new", params: { workOrderId: j.id } })} />
          </View>
        ) : null}

        <Card title={t("Job progress")}>
          {j.steps.map((st, i) => {
            const current = !st.doneISO && j.steps.findIndex((x) => !x.doneISO) === i;
            return (
              <Pressable key={`${st.name}-${i}`} onPress={() => toggle(i)} accessibilityRole="checkbox" accessibilityState={{ checked: !!st.doneISO }} style={s.step}>
                <Ionicons name={st.doneISO ? "checkmark-circle" : current ? "ellipse" : "ellipse-outline"} size={26} color={st.doneISO || current ? colors.brand : colors.field} />
                <View style={{ flex: 1 }}>
                  <Text style={[text.row, !st.doneISO && !current && { fontWeight: "400" }]}>{t(st.name)}</Text>
                  {st.doneISO ? <Text style={text.sub}>{dayLabel(st.doneISO)}</Text> : null}
                </View>
                {current ? <Text style={[text.label, { color: colors.brand }]}>{t("Tap when done")}</Text> : null}
              </Pressable>
            );
          })}
          {!j.steps.length ? <Text style={[text.sub, { padding: 14 }]}>{t("No steps. Add them on the website.")}</Text> : null}
        </Card>

        <View style={s.quick}>
          <Quick icon="car-outline" label={t("Challan")} onPress={() => router.push({ pathname: "/jobs/[id]/challan", params: { id: j.id } })} />
          <Quick icon="receipt-outline" label={t("Bill")} onPress={() => router.push({ pathname: "/jobs/[id]/bill", params: { id: j.id } })} />
          {j.quotation ? <Quick icon="document-text-outline" label={t("Quotation")} onPress={() => router.push({ pathname: "/quotations/[id]", params: { id: j.quotation!.id } })} /> : null}
          <Quick icon="globe-outline" label={t("On website")} onPress={() => openOnWeb(`/work-orders/${j.id}`)} />
        </View>

        <Card title={t("Items")}>
          {j.items.map((it, i) => (
            <Row
              key={it.id}
              title={it.title}
              sub={t("Ordered {o} · delivered {d} · billed {b} {u}", { o: qty(it.ordered), d: qty(it.delivered), b: qty(it.billed), u: it.unit })}
              last={i === j.items.length - 1}
            />
          ))}
        </Card>

        {j.challans.length ? (
          <Card title={t("Challans · {n}", { n: j.challans.length })}>
            {j.challans.map((c, i) => (
              <Row key={c.id} title={c.challanNo} sub={dayLabel(c.dateISO)} onPress={() => openOnWeb(`/challans/${c.id}`)} last={i === j.challans.length - 1} />
            ))}
          </Card>
        ) : null}
        {j.bills.length ? (
          <Card title={t("Bills · {n}", { n: j.bills.length })}>
            {j.bills.map((b, i) => (
              <Row
                key={b.id}
                title={b.invoiceNo}
                sub={`${dayLabel(b.dateISO)} · ${formatBdt(b.netPayable)}${b.balance ? ` · ${t("due {v}", { v: formatBdt(b.balance) })}` : ""}`}
                right={b.status === "SENT" ? <Button small kind="outline" label={t("Send")} onPress={() => setSendBill(b.id)} /> : <Badge label={t(b.status === "DRAFT" ? "Draft" : "Cancelled")} />}
                onPress={() => openOnWeb(`/bills/${b.id}`)}
                last={i === j.bills.length - 1}
              />
            ))}
          </Card>
        ) : null}

        {running ? (
          <Button kind="ghost" label={t("Close job")} busy={status.isPending} onPress={close} />
        ) : j.status === "CLOSED" || j.status === "CANCELLED" ? (
          <Button kind="ghost" label={t("Open job again")} busy={status.isPending} onPress={() => status.mutate("RUNNING")} />
        ) : null}
      </ScrollView>
      <SendSheet kind="bill" id={sendBill ?? ""} visible={!!sendBill} onClose={() => setSendBill(null)} />
    </>
  );
}

function Quick({ icon, label, onPress }: { icon: ComponentProps<typeof Ionicons>["name"]; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [s.quickBtn, pressed && { opacity: 0.7 }]}>
      <Ionicons name={icon} size={22} color={colors.brand} />
      <Text style={s.quickText}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  body: { padding: space.lg, gap: space.md, paddingBottom: 40 },
  alert: { flexDirection: "row", alignItems: "center", gap: space.sm, backgroundColor: colors.amberTint, borderWidth: 1, borderColor: "#f1d9a6", borderRadius: radius.md, padding: 10 },
  tiles: { flexDirection: "row", gap: space.sm },
  step: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 10, minHeight: 48 },
  quick: { flexDirection: "row", gap: space.sm },
  quickBtn: { flex: 1, alignItems: "center", gap: 6, paddingVertical: 10, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: radius.md },
  quickText: { fontSize: 12, fontWeight: "600", color: colors.ink },
});
