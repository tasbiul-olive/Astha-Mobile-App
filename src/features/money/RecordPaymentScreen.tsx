import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { endpoints } from "@/api";
import { errorMessage } from "@/api/client";
import { qk, refreshMoney } from "@/api/query";
import type { PaymentDraft, PaymentMethod, PaymentOptions, PaymentType } from "@/api/types";
import { useT } from "@/i18n";
import { formatBdt } from "@/lib/money";
import { colors, radius, space, text } from "@/theme";
import { useOfflineOptions } from "@/offline/offline-form";
import { GENERAL, paymentFromGeneral } from "@/offline/offline-options";
import { doneWithSaved, isOfflineError, knownOffline, offerSaveLater, savedItem } from "@/offline/save-later";
import { Button, Empty, ErrorView, Loading, OfflineBar } from "@/ui";
import { BottomBar, Chip, ChipRow, Field, FieldRow, PickerField, TotalLine } from "@/ui/forms";
import { PAYMENT_METHOD_LABEL, PAYMENT_TYPE_LABEL, netPreview, newRequestKey, parseAmount, paymentProblem, percentOf } from "./money-logic";
import { PickSheet } from "./PickSheet";

const TYPES: PaymentType[] = ["BILL", "ADVANCE", "SECURITY_RETURN"];
const METHODS: PaymentMethod[] = ["BANK_TRANSFER", "CHEQUE", "CASH", "MOBILE_BANKING"];

/** "Got paid": record money that came in, filled from a job, a bill or a cheque when opened from one. */
export function RecordPaymentScreen() {
  const t = useT();
  const client = useQueryClient();
  const params = useLocalSearchParams<{ workOrderId?: string; invoiceId?: string; type?: string; chequeId?: string; outboxId?: string }>();
  const p = { workOrderId: params.workOrderId || undefined, invoiceId: params.invoiceId || undefined, type: params.type || undefined, chequeId: params.chequeId || undefined };
  const key = JSON.stringify(p);
  // Always reloaded online; the last copy stays on the phone for offline use.
  const options = useQuery({ queryKey: qk.paymentOptions(key), queryFn: () => endpoints.paymentOptions(p), staleTime: 0 });
  const offline = useOfflineOptions(options, (today) => {
    const general = client.getQueryData<PaymentOptions>(qk.paymentOptions(GENERAL));
    return general ? paymentFromGeneral(general, p, today) : null;
  });
  return (
    <View style={s.screen}>
      <Stack.Screen options={{ title: t("Record payment") }} />
      <OfflineBar />
      {offline.state === "ready" ? (
        <Form key={key} o={offline.options} outboxId={params.outboxId || undefined} />
      ) : offline.state === "none" ? (
        <Empty message={t("Open this once with the network first.")} />
      ) : options.isPending ? (
        <Loading />
      ) : (
        <ErrorView error={options.error} onRetry={() => void options.refetch()} retryLabel={t("Try again")} />
      )}
    </View>
  );
}

function Form({ o, outboxId }: { o: PaymentOptions; outboxId?: string }) {
  const t = useT();
  const router = useRouter();
  // Opened from Waiting to send: the saved form and its key.
  const [saved] = useState(() => savedItem(outboxId, "payment"));
  const [d, setD] = useState<PaymentDraft>((saved?.body as PaymentDraft | undefined) ?? o.draft);
  // One key per open form: a repeat of the same Save (lost answer, double tap) is saved once.
  const [requestKey] = useState(() => saved?.requestKey ?? newRequestKey());
  const [picker, setPicker] = useState<"job" | "bill" | "account" | null>(null);
  const set = (patch: Partial<PaymentDraft>) => setD((x) => ({ ...x, ...patch }));

  const job = o.workOrders.find((w) => w.id === d.workOrderId);
  const bill = job?.bills.find((b) => b.id === d.invoiceId);
  const account = o.accounts.find((a) => a.id === d.accountId);
  const net = useMemo(() => netPreview(d.grossAmount, d.vatDeducted, d.aitDeducted, d.retentionHeld), [d.grossAmount, d.vatDeducted, d.aitDeducted, d.retentionHeld]);

  const pickJob = (id: string) => {
    const w = o.workOrders.find((x) => x.id === id);
    // The oldest bill with money left is chosen first, as on the website.
    const first = d.type === "BILL" ? w?.bills.find((b) => b.balance > 0.009) : undefined;
    set({ workOrderId: id, invoiceId: first?.id ?? "", grossAmount: first ? String(first.balance) : d.grossAmount });
  };
  const pickBill = (id: string) => {
    const b = job?.bills.find((x) => x.id === id);
    set({ invoiceId: id, grossAmount: b ? String(b.balance) : d.grossAmount });
  };

  const later = () =>
    offerSaveLater({
      t,
      kind: "payment",
      body: d,
      requestKey,
      label: job?.label ?? t("Payment"),
      amount: parseAmount(d.grossAmount || "0") || 0,
      outboxId: saved?.id,
      onSaved: () => router.back(),
    });

  const save = useMutation({
    mutationFn: () => endpoints.savePayment(d, requestKey),
    onSuccess: async () => {
      doneWithSaved(saved?.id);
      await refreshMoney();
      const vds = d.method === "CHEQUE" || (parseAmount(d.vatDeducted || "0") || 0) > 0;
      Alert.alert(t("Payment saved"), vds ? t("Keep the VDS certificate for this payment.") : undefined, [{ text: t("Done"), onPress: () => router.back() }]);
    },
    onError: (e) => (isOfflineError(e) ? later() : Alert.alert(t("Not saved"), errorMessage(e))),
  });

  const onSave = () => {
    const problem = paymentProblem(d);
    if (problem) return Alert.alert(t("Check the form"), t(problem));
    if (knownOffline()) return later();
    save.mutate();
  };

  const pct = (field: "vatDeducted" | "aitDeducted" | "retentionHeld", rates: number[]) => (
    <View style={s.pcts}>
      {rates.map((r) => (
        <Chip key={r} label={`${r}%`} onPress={() => set({ [field]: percentOf(d.grossAmount, r) })} />
      ))}
    </View>
  );

  return (
    <>
      <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
        {saved?.error ? <Text style={[text.sub, { color: colors.danger }]}>{t("Couldn't send: {msg}", { msg: saved.error })}</Text> : null}
        {d.chequeId ? <Text style={text.sub}>{t("Filled from the cheque. Saving links the cheque to this payment.")}</Text> : null}
        <PickerField label={t("Work order")} value={job?.label} sub={job ? t("{v} still to collect", { v: formatBdt(job.due) }) : undefined} placeholder={t("Choose a work order")} onPress={() => setPicker("job")} />
        <View style={{ gap: 4 }}>
          <Text style={text.label}>{t("What it is for")}</Text>
          <ChipRow>
            {TYPES.map((ty) => (
              <Chip key={ty} label={t(PAYMENT_TYPE_LABEL[ty])} on={d.type === ty} onPress={() => set({ type: ty, invoiceId: ty === "BILL" ? d.invoiceId : "" })} />
            ))}
          </ChipRow>
        </View>
        {d.type === "BILL" && job ? (
          <PickerField label={t("Bill")} value={bill ? `${bill.invoiceNo}` : t("Any sent bill on this job")} sub={bill ? t("{v} left", { v: formatBdt(bill.balance) }) : undefined} onPress={() => setPicker("bill")} />
        ) : null}
        <FieldRow>
          <Field label={t("Amount it settles (৳)")} value={d.grossAmount} onChange={(v) => set({ grossAmount: v })} keyboard="decimal-pad" money />
          <Field label={t("Date (YYYY-MM-DD)")} value={d.dateISO} onChange={(v) => set({ dateISO: v })} />
        </FieldRow>
        <Field label={t("VAT deducted at source (VDS)")} value={d.vatDeducted} onChange={(v) => set({ vatDeducted: v })} keyboard="decimal-pad" placeholder="0" />
        {pct("vatDeducted", [7.5, 15])}
        <Field label={t("AIT deducted")} value={d.aitDeducted} onChange={(v) => set({ aitDeducted: v })} keyboard="decimal-pad" placeholder="0" />
        {pct("aitDeducted", [3, 5, 7])}
        <Field label={t("Retention / security kept")} value={d.retentionHeld} onChange={(v) => set({ retentionHeld: v })} keyboard="decimal-pad" placeholder="0" />
        {pct("retentionHeld", [5, 10])}
        <View style={s.totals}>
          <TotalLine label={t("Reached the bank")} value={net === null ? "–" : formatBdt(net)} strong color={net !== null && net < 0 ? colors.danger : undefined} />
        </View>
        <View style={{ gap: 4 }}>
          <Text style={text.label}>{t("How it came")}</Text>
          <ChipRow>
            {METHODS.map((m) => (
              <Chip key={m} label={t(PAYMENT_METHOD_LABEL[m])} on={d.method === m} onPress={() => set({ method: m })} />
            ))}
          </ChipRow>
        </View>
        <Field label={t("Cheque or transaction number")} value={d.reference} onChange={(v) => set({ reference: v })} placeholder={t("optional")} />
        {o.accounts.length ? <PickerField label={t("Into account")} value={account?.name} placeholder={t("optional")} onPress={() => setPicker("account")} /> : null}
        <Field label={t("Notes")} value={d.notes} onChange={(v) => set({ notes: v })} multiline placeholder={t("optional")} />
      </ScrollView>
      <BottomBar>
        <View style={{ flex: 1 }}>
          <Button label={t("Save payment")} busy={save.isPending} onPress={onSave} />
        </View>
      </BottomBar>
      <PickSheet
        title={t("Choose a work order")}
        visible={picker === "job"}
        options={o.workOrders.map((w) => ({ id: w.id, title: w.label, sub: t("{v} still to collect", { v: formatBdt(w.due) }) }))}
        onPick={pickJob}
        onClose={() => setPicker(null)}
      />
      <PickSheet
        title={t("Bill")}
        search={false}
        visible={picker === "bill"}
        options={[{ id: "", title: t("Any sent bill on this job") }, ...(job?.bills ?? []).map((b) => ({ id: b.id, title: b.invoiceNo, sub: t("{v} left of {n}", { v: formatBdt(b.balance), n: formatBdt(b.netPayable) }) }))]}
        onPick={pickBill}
        onClose={() => setPicker(null)}
      />
      <PickSheet
        title={t("Into account")}
        search={false}
        visible={picker === "account"}
        options={[{ id: "", title: t("No account") }, ...o.accounts.map((a) => ({ id: a.id, title: a.name }))]}
        onPick={(id) => set({ accountId: id })}
        onClose={() => setPicker(null)}
      />
    </>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  body: { padding: space.lg, gap: space.md, paddingBottom: 40 },
  pcts: { flexDirection: "row", gap: space.sm, marginTop: -4 },
  totals: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: radius.lg, padding: 14 },
});
