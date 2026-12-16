import Ionicons from "@expo/vector-icons/Ionicons";
import { useMutation } from "@tanstack/react-query";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { type ComponentProps, useState } from "react";
import { Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { endpoints } from "@/api";
import { errorMessage } from "@/api/client";
import { refreshSales } from "@/api/query";
import type { LostReason, QuoteDetail, QuotationStatus } from "@/api/types";
import { useAuth } from "@/auth/store";
import { useT } from "@/i18n";
import { formatBdt } from "@/lib/money";
import { colors, radius, space, text } from "@/theme";
import { Button, Card, ErrorView, Loading, Row } from "@/ui";
import { Badge, BottomBar, Field, FieldRow, Sheet, TotalLine } from "@/ui/forms";
import { SendSheet } from "../send/SendSheet";
import { LOST_REASONS, STATUS_LABEL, STATUS_TONE, dayLabel, refOf } from "./status";
import { useQuote } from "./use-quotes";

export function QuoteDetailScreen() {
  const t = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const q = useQuote(id);
  return (
    <View style={s.screen}>
      <Stack.Screen options={{ title: q.data ? refOf(q.data.number, q.data.revision) : t("Quotation") }} />
      {q.isPending ? (
        <Loading />
      ) : q.isError ? (
        <ErrorView error={q.error} onRetry={() => q.refetch()} retryLabel={t("Try again")} />
      ) : (
        <Detail q={q.data} refreshing={q.isRefetching} onRefresh={() => q.refetch()} />
      )}
    </View>
  );
}

function Detail({ q, refreshing, onRefresh }: { q: QuoteDetail; refreshing: boolean; onRefresh: () => void }) {
  const t = useT();
  const router = useRouter();
  const isAdmin = useAuth((s) => s.user?.role === "ADMIN");
  const [sending, setSending] = useState(false);
  const [losing, setLosing] = useState(false);

  const done = async (note?: string) => {
    await refreshSales();
    if (note) Alert.alert(t("Quotation"), t(note));
  };

  const status = useMutation({
    mutationFn: (to: QuotationStatus) => endpoints.setQuoteStatus(q.id, to),
    onSuccess: async (r, to) => {
      await done(r.note);
      if (to === "WON" && r.workOrderId) router.push({ pathname: "/jobs/[id]", params: { id: r.workOrderId } });
    },
    onError: (e) => Alert.alert(t("Not saved"), errorMessage(e)),
  });
  const copy = useMutation({
    mutationFn: (mode: "nextYear" | "revision") => endpoints.copyQuote(q.id, mode),
    onSuccess: async (r) => {
      await refreshSales();
      router.push({ pathname: "/quotations/[id]", params: { id: r.id } });
    },
    onError: (e) => Alert.alert(t("Not saved"), errorMessage(e)),
  });

  const markWon = () =>
    Alert.alert(t("Mark as won?"), t("This makes its work order."), [
      { text: t("Cancel"), style: "cancel" },
      { text: t("Won"), onPress: () => status.mutate("WON") },
    ]);

  const open = q.isLatest && (q.status === "DRAFT" || q.status === "SUBMITTED");
  const pending = q.approval.status === "PENDING";

  return (
    <>
      <ScrollView contentContainerStyle={s.body} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.brand]} />}>
        <View style={s.head}>
          <View style={s.headTop}>
            <Badge label={t(STATUS_LABEL[q.displayStatus])} tone={STATUS_TONE[q.displayStatus]} />
            {q.status === "SUBMITTED" ? (
              <Text style={text.sub}>{q.daysLeft >= 0 ? t("Valid until {d} · {n} days left", { d: dayLabel(q.validUntilISO), n: q.daysLeft }) : t("Expired on {d}", { d: dayLabel(q.validUntilISO) })}</Text>
            ) : null}
          </View>
          <Text style={[text.sub, { marginTop: 8 }]}>{q.client.name}</Text>
          <Text style={[text.heading, { marginTop: 2 }]}>{q.subject}</Text>
          <Text style={s.total}>{formatBdt(q.total)}</Text>
          {q.costing ? (
            <View style={s.badges}>
              <Badge label={q.costing.cost === null ? t("Cost not entered on every item") : t("Cost {v}", { v: formatBdt(q.costing.cost) })} />
              {q.costing.profit !== null ? <Badge tone="green" label={t("Profit {v} · {p}%", { v: formatBdt(q.costing.profit), p: q.costing.marginPercent ?? 0 })} /> : null}
            </View>
          ) : null}
        </View>

        {pending ? <ApprovalBox q={q} isAdmin={isAdmin} /> : null}
        {q.approval.status === "REJECTED" ? (
          <Notice tone="red" icon="close-circle-outline" title={t("Not approved")} body={q.approval.note ?? ""} />
        ) : null}
        {q.approval.needed && !pending && q.isLatest ? (
          <Notice tone="amber" icon="alert-circle-outline" title={t("Needs an admin's approval")} body={t("It goes to an admin when you mark it Submitted or Won.")} />
        ) : null}
        {q.lost ? (
          <Notice
            tone="red"
            icon="trending-down-outline"
            title={t("Lost: {r}", { r: t(q.lost.label) })}
            body={[q.lost.competitorName, q.lost.competitorRate !== null ? formatBdt(q.lost.competitorRate) : "", q.lost.note].filter(Boolean).join(" · ")}
          />
        ) : null}
        {q.workOrder ? (
          <Card>
            <Row title={t("Work order {n}", { n: q.workOrder.number })} sub={t("Open the job")} onPress={() => router.push({ pathname: "/jobs/[id]", params: { id: q.workOrder!.id } })} last right={<Ionicons name="chevron-forward" size={18} color={colors.muted} />} />
          </Card>
        ) : null}

        <View style={s.actions}>
          <Action icon="send-outline" label={t("Send")} onPress={() => setSending(true)} />
          <Action icon="copy-outline" label={t("Next year")} busy={copy.isPending && copy.variables === "nextYear"} onPress={() => copy.mutate("nextYear")} />
          {q.isLatest ? <Action icon="git-branch-outline" label={t("Revision")} busy={copy.isPending && copy.variables === "revision"} onPress={() => copy.mutate("revision")} /> : null}
          {q.isLatest && q.status !== "WON" ? <Action icon="create-outline" label={t("Edit")} onPress={() => router.push({ pathname: "/quotations/[id]/edit", params: { id: q.id } })} /> : null}
        </View>

        <Card title={t("Items · {n}", { n: q.items.length })}>
          {q.items.map((it, i) => (
            <Row
              key={it.id ?? i}
              title={it.title}
              sub={`${it.quantity} ${it.unit} × ${formatBdt(it.rate, 2)}${it.unitCost != null ? ` · ${t("cost")} ${formatBdt(it.unitCost, 2)}` : ""}`}
              right={<Text style={s.amount}>{formatBdt(it.amount ?? it.quantity * it.rate)}</Text>}
              last={i === q.items.length - 1}
            />
          ))}
          <View style={{ padding: 14, borderTopWidth: 1, borderTopColor: colors.lineSoft }}>
            {q.discount > 0 ? (
              <>
                <TotalLine label={t("Subtotal")} value={formatBdt(q.subtotal)} />
                <TotalLine label={t("Discount")} value={`− ${formatBdt(q.discount)}`} />
              </>
            ) : null}
            <TotalLine label={q.pricesExcludeVat ? t("Total (VAT extra)") : t("Total")} value={formatBdt(q.total)} strong />
          </View>
        </Card>

        {q.terms.length ? (
          <Card title={t("Terms")}>
            <View style={{ padding: 14, gap: 6 }}>
              {q.terms.map((term, i) => (
                <Text key={i} style={text.body}>
                  {i + 1}. {term}
                </Text>
              ))}
            </View>
          </Card>
        ) : null}
        <Text style={[text.sub, { textAlign: "center" }]}>
          {[q.letterhead.name, dayLabel(q.dateISO), q.createdBy ? t("by {n}", { n: q.createdBy }) : ""].filter(Boolean).join(" · ")}
        </Text>
      </ScrollView>

      {open && !pending ? (
        <BottomBar>
          {q.status === "DRAFT" ? (
            <View style={{ flex: 1 }}>
              <Button kind="outline" label={t("Mark sent")} busy={status.isPending && status.variables === "SUBMITTED"} onPress={() => status.mutate("SUBMITTED")} />
            </View>
          ) : (
            <View style={{ flex: 1 }}>
              <Button kind="danger" label={t("Lost")} onPress={() => setLosing(true)} />
            </View>
          )}
          <View style={{ flex: 1 }}>
            <Button icon="checkmark" label={t("Won")} busy={status.isPending && status.variables === "WON"} onPress={markWon} />
          </View>
        </BottomBar>
      ) : null}

      <SendSheet kind="quotation" id={q.id} visible={sending} onClose={() => setSending(false)} />
      <LostSheet id={q.id} visible={losing} onClose={() => setLosing(false)} />
    </>
  );
}

function ApprovalBox({ q, isAdmin }: { q: QuoteDetail; isAdmin: boolean }) {
  const t = useT();
  const [note, setNote] = useState("");
  const decide = useMutation({
    mutationFn: (approve: boolean) => endpoints.decideApproval(q.id, approve, note),
    onSuccess: async (r) => {
      await refreshSales();
      if (r.note) Alert.alert(t("Quotation"), t(r.note));
    },
    onError: (e) => Alert.alert(t("Not saved"), errorMessage(e)),
  });
  if (!isAdmin) {
    return <Notice tone="amber" icon="time-outline" title={t("Waiting for an admin's approval")} body={t("Above the approval amount, so an admin checks it before it goes out.")} />;
  }
  return (
    <View style={[s.notice, s.amber, { gap: space.sm }]}>
      <Text style={[text.row, { color: colors.amber }]}>{t("Waiting for your approval")}</Text>
      <Text style={[text.sub, { color: colors.amber }]}>
        {t("Sent by {n}. Your approval amount is {v}.", { n: q.approval.requestedBy ?? "staff", v: q.approval.limit !== null ? formatBdt(q.approval.limit) : "–" })}
      </Text>
      <Field label={t("Note for the writer")} value={note} onChange={setNote} />
      <FieldRow>
        <View style={{ flex: 1 }}>
          <Button kind="outline" label={t("Send back")} busy={decide.isPending && decide.variables === false} onPress={() => decide.mutate(false)} />
        </View>
        <View style={{ flex: 1 }}>
          <Button icon="checkmark" label={t("Approve")} busy={decide.isPending && decide.variables === true} onPress={() => decide.mutate(true)} />
        </View>
      </FieldRow>
    </View>
  );
}

function LostSheet({ id, visible, onClose }: { id: string; visible: boolean; onClose: () => void }) {
  const t = useT();
  const [reason, setReason] = useState<LostReason>("PRICE");
  const [who, setWho] = useState("");
  const [rate, setRate] = useState("");
  const [note, setNote] = useState("");
  const save = useMutation({
    mutationFn: () => endpoints.setQuoteStatus(id, "LOST", { reason, competitorName: who, competitorRate: rate, note }),
    onSuccess: async () => {
      await refreshSales();
      onClose();
    },
    onError: (e) => Alert.alert(t("Not saved"), errorMessage(e)),
  });
  return (
    <Sheet
      visible={visible}
      title={t("Why was it lost?")}
      onClose={onClose}
      tall
      footer={
        <View style={{ flex: 1 }}>
          <Button kind="danger" label={t("Mark as lost")} busy={save.isPending} onPress={() => save.mutate()} />
        </View>
      }
    >
      <View style={{ gap: space.sm }} accessibilityRole="radiogroup">
        {LOST_REASONS.map((r) => (
          <Pressable key={r.key} onPress={() => setReason(r.key)} accessibilityRole="radio" accessibilityState={{ checked: reason === r.key }} style={[s.reason, reason === r.key && s.reasonOn]}>
            <Ionicons name={reason === r.key ? "radio-button-on" : "radio-button-off"} size={20} color={reason === r.key ? colors.brand : colors.muted} />
            <Text style={[text.body, reason === r.key && { fontWeight: "600" }]}>{t(r.label)}</Text>
          </Pressable>
        ))}
      </View>
      <FieldRow>
        <Field label={t("Who won it")} value={who} onChange={setWho} />
        <Field label={t("Their rate")} value={rate} onChange={setRate} keyboard="decimal-pad" />
      </FieldRow>
      <Field label={t("Note")} value={note} onChange={setNote} />
      <Text style={text.sub}>{t("This feeds the Win and loss report, so you learn which prices lose work.")}</Text>
    </Sheet>
  );
}

function Action({ icon, label, onPress, busy }: { icon: ComponentProps<typeof Ionicons>["name"]; label: string; onPress: () => void; busy?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={busy} accessibilityRole="button" style={({ pressed }) => [s.action, (pressed || busy) && { opacity: 0.6 }]}>
      <View style={s.actionIcon}>
        <Ionicons name={icon} size={22} color={colors.brand} />
      </View>
      <Text style={s.actionText}>{label}</Text>
    </Pressable>
  );
}

function Notice({ tone, icon, title, body }: { tone: "amber" | "red"; icon: ComponentProps<typeof Ionicons>["name"]; title: string; body: string }) {
  const fg = tone === "amber" ? colors.amber : colors.danger;
  return (
    <View style={[s.notice, tone === "amber" ? s.amber : s.red, { flexDirection: "row", gap: space.sm }]}>
      <Ionicons name={icon} size={20} color={fg} />
      <View style={{ flex: 1 }}>
        <Text style={[text.row, { color: fg }]}>{title}</Text>
        {body ? <Text style={[text.sub, { color: fg, marginTop: 2 }]}>{body}</Text> : null}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  body: { padding: space.lg, gap: space.md, paddingBottom: 40 },
  head: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: radius.lg, padding: 14 },
  headTop: { flexDirection: "row", alignItems: "center", gap: space.sm, flexWrap: "wrap" },
  total: { fontSize: 28, fontWeight: "700", color: colors.ink, marginTop: 6, fontVariant: ["tabular-nums"] },
  badges: { flexDirection: "row", gap: 6, marginTop: 8, flexWrap: "wrap" },
  actions: { flexDirection: "row", justifyContent: "space-around" },
  action: { alignItems: "center", gap: 6, minWidth: 64 },
  actionIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.brandTint, alignItems: "center", justifyContent: "center" },
  actionText: { fontSize: 12, fontWeight: "600", color: colors.ink },
  amount: { fontSize: 14, fontWeight: "600", color: colors.ink, fontVariant: ["tabular-nums"] },
  notice: { borderRadius: radius.md, borderWidth: 1, padding: 12 },
  amber: { backgroundColor: colors.amberTint, borderColor: "#f1d9a6" },
  red: { backgroundColor: colors.dangerTint, borderColor: "#f3c5bf" },
  reason: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 44, paddingHorizontal: 12, borderWidth: 1, borderColor: colors.line, borderRadius: 12 },
  reasonOn: { borderColor: colors.brand, backgroundColor: colors.brandTint },
});
