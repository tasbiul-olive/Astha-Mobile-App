import { useMutation, useQuery } from "@tanstack/react-query";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { endpoints } from "@/api";
import { errorMessage } from "@/api/client";
import { refreshSales } from "@/api/query";
import type { BillDraft } from "@/api/types";
import { useT } from "@/i18n";
import { formatBdt } from "@/lib/money";
import { colors, radius, space, text } from "@/theme";
import { Button, ErrorView, Loading } from "@/ui";
import { BottomBar, Field, FieldRow, TotalLine } from "@/ui/forms";
import { SendSheet } from "../send/SendSheet";
import { Stepper } from "./Stepper";
import { billSums, num } from "./bill-sums";
import { qty } from "./use-jobs";

/** New bill from a work order: filled with what is delivered and not billed yet. */
export function BillScreen() {
  const t = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const draft = useQuery({ queryKey: ["jobs", "bill-draft", id], queryFn: () => endpoints.billDraft(id), staleTime: 0 });
  return (
    <View style={s.screen}>
      <Stack.Screen options={{ title: t("New bill") }} />
      {draft.isPending ? <Loading /> : draft.isError ? <ErrorView error={draft.error} onRetry={() => draft.refetch()} retryLabel={t("Try again")} /> : <Form d={draft.data} />}
    </View>
  );
}

function Form({ d }: { d: BillDraft }) {
  const t = useT();
  const router = useRouter();
  const [subject, setSubject] = useState(d.subject);
  const [dateISO, setDate] = useState(d.dateISO);
  const [dueISO, setDue] = useState("");
  const [vat, setVat] = useState(String(d.vatRate));
  const [advance, setAdvance] = useState(d.advanceAdjusted ? String(d.advanceAdjusted) : "");
  const [discount, setDiscount] = useState(d.discount ? String(d.discount) : "");
  const [qtys, setQtys] = useState(() => d.items.map((it) => String(it.quantity)));
  const [rates, setRates] = useState(() => d.items.map((it) => String(it.rate)));
  const [sendId, setSendId] = useState<string | null>(null);
  // A fresh draft from the server resets the lines, as before, but during render instead of in an effect.
  const [shownDraft, setShownDraft] = useState(d);
  if (shownDraft !== d) {
    setShownDraft(d);
    setQtys(d.items.map((it) => String(it.quantity)));
    setRates(d.items.map((it) => String(it.rate)));
  }

  const sums = useMemo(
    () => billSums(d.items.map((_, i) => ({ quantity: num(qtys[i] ?? "0"), rate: num(rates[i] ?? "0") })), num(vat), num(advance), num(discount)),
    [d.items, qtys, rates, vat, advance, discount],
  );

  const body = () => ({
    workOrderId: d.workOrder.id,
    dateISO,
    dueDateISO: dueISO,
    subject,
    vatRate: vat || "0",
    advanceAdjusted: advance || "0",
    discount: discount || "0",
    printedNote: "",
    notes: "",
    items: d.items.map((it, i) => ({
      workOrderItemId: it.workOrderItemId,
      title: it.title,
      specification: it.specification,
      ...(it.specDoc ? { specDoc: it.specDoc } : {}),
      quantity: qtys[i] ?? "0",
      unit: it.unit,
      rate: rates[i] ?? "0",
    })),
  });

  const save = useMutation({
    mutationFn: async (send: boolean) => {
      const { id } = await endpoints.saveBill(body());
      if (!send) return { id, send, sendError: null };
      // The bill is saved either way; a refusal to mark it sent must not make the person save it twice.
      try {
        await endpoints.setBillStatus(id, "SENT");
        return { id, send, sendError: null };
      } catch (e) {
        return { id, send: false, sendError: errorMessage(e) };
      }
    },
    onSuccess: async ({ id, send, sendError }) => {
      await refreshSales();
      if (send) setSendId(id);
      else
        Alert.alert(
          t("Bill saved as draft"),
          sendError ?? t("Mark it Sent when it goes to the client; then it counts as owed."),
          [{ text: t("Done"), onPress: () => router.back() }],
        );
    },
    onError: (e) => Alert.alert(t("Not saved"), errorMessage(e)),
  });

  return (
    <>
      <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
        <Text style={text.sub}>
          {d.workOrder.number} · {d.workOrder.clientName}
          {d.workOrder.woNumber ? ` · PO ${d.workOrder.woNumber}` : ""}
        </Text>
        <Text style={text.sub}>{d.challansUsed ? t("Filled from what was delivered and not billed yet.") : t("Filled from what was ordered and not billed yet.")}</Text>
        <Field label={t("Subject")} value={subject} onChange={setSubject} />
        {d.items.map((it, i) => (
          <View key={it.workOrderItemId} style={s.line}>
            <Text style={[text.row, { fontSize: 15 }]}>{it.title}</Text>
            <Text style={text.sub}>
              {t("Ordered {o}", { o: qty(it.ordered) })}
              {d.challansUsed ? ` · ${t("delivered {d}", { d: qty(it.delivered) })}` : ""} · {t("billed before {b} {u}", { b: qty(it.billedBefore), u: it.unit })}
            </Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: space.sm, marginTop: 10 }}>
              <Stepper label={it.title} value={qtys[i] ?? "0"} onChange={(v) => setQtys((x) => x.map((q, k) => (k === i ? v : q)))} />
              <Text style={text.sub}>×</Text>
              <View style={{ flex: 1 }}>
                <Field label={t("Rate")} value={rates[i] ?? ""} onChange={(v) => setRates((x) => x.map((r, k) => (k === i ? v : r)))} keyboard="decimal-pad" />
              </View>
            </View>
          </View>
        ))}
        <FieldRow>
          <Field label={t("Bill date")} value={dateISO} onChange={setDate} />
          <Field label={t("Payment due (YYYY-MM-DD)")} value={dueISO} onChange={setDue} placeholder={t("optional")} />
        </FieldRow>
        <FieldRow>
          <Field label={t("VAT %")} value={vat} onChange={setVat} keyboard="decimal-pad" />
          <Field label={t("Discount (৳)")} value={discount} onChange={setDiscount} keyboard="decimal-pad" hint={d.discountAvailable ? t("up to {v}", { v: formatBdt(d.discountAvailable) }) : undefined} />
        </FieldRow>
        <Field label={t("Advance taken off (৳)")} value={advance} onChange={setAdvance} keyboard="decimal-pad" hint={t("{v} of advance not used yet", { v: formatBdt(d.advanceAvailable) })} />
        <View style={s.totals}>
          {sums.discount ? <TotalLine label={t("Less discount")} value={`− ${formatBdt(sums.discount)}`} /> : null}
          <TotalLine label={t("Amount")} value={formatBdt(sums.amount)} />
          <TotalLine label={t("VAT {p}%", { p: num(vat) })} value={formatBdt(sums.vat)} />
          <TotalLine label={t("Total")} value={formatBdt(sums.total)} strong />
          {sums.adjusted ? <TotalLine label={t("Less advance received")} value={`− ${formatBdt(sums.adjusted)}`} color={colors.brand} /> : null}
          <View style={{ height: 1, backgroundColor: colors.line, marginVertical: 6 }} />
          <TotalLine label={t("Net payable")} value={formatBdt(sums.net)} strong />
        </View>
      </ScrollView>
      <BottomBar>
        <View style={{ flex: 1 }}>
          <Button kind="outline" label={t("Save draft")} busy={save.isPending && save.variables === false} onPress={() => save.mutate(false)} />
        </View>
        <View style={{ flex: 1 }}>
          <Button icon="send" label={t("Save and send")} busy={save.isPending && save.variables === true} onPress={() => save.mutate(true)} />
        </View>
      </BottomBar>
      <SendSheet
        kind="bill"
        id={sendId ?? ""}
        visible={!!sendId}
        onClose={() => {
          setSendId(null);
          router.back();
        }}
      />
    </>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  body: { padding: space.lg, gap: space.md, paddingBottom: 40 },
  line: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: radius.lg, padding: 14 },
  totals: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: radius.lg, padding: 14 },
});
