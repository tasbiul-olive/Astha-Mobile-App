import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { endpoints } from "@/api";
import { errorMessage } from "@/api/client";
import { qk, refreshCosts } from "@/api/query";
import type { PayDraft, PaymentMethod, PayOptions } from "@/api/types";
import { useT } from "@/i18n";
import { formatBdt } from "@/lib/money";
import { colors, radius, space, text } from "@/theme";
import { useOfflineOptions } from "@/offline/offline-form";
import { GENERAL, payFromGeneral } from "@/offline/offline-options";
import { doneWithSaved, isOfflineError, knownOffline, offerSaveLater, savedItem } from "@/offline/save-later";
import { Button, Empty, ErrorView, Loading, OfflineBar } from "@/ui";
import { BottomBar, Chip, ChipRow, Field, FieldRow, PickerField } from "@/ui/forms";
import { PAYMENT_METHOD_LABEL, newRequestKey, parseAmount } from "../money/money-logic";
import { PickSheet } from "../money/PickSheet";
import { billLabel, isDirty, paidInAdvance, payProblem } from "./costs-logic";
import { useDiscardGuard } from "./use-costs";

const METHODS: PaymentMethod[] = ["BANK_TRANSFER", "CHEQUE", "CASH", "MOBILE_BANKING"];

/** Pay a supplier: for one bill or towards their oldest bills, or pay an expense that has no supplier. */
export function PaySupplierScreen() {
  const t = useT();
  const client = useQueryClient();
  const params = useLocalSearchParams<{ supplierId?: string; expenseId?: string; outboxId?: string }>();
  const p = { supplierId: params.supplierId || undefined, expenseId: params.expenseId || undefined };
  const key = JSON.stringify(p);
  // Always reloaded online; the last copy stays on the phone for offline use.
  const options = useQuery({ queryKey: qk.payOptions(key), queryFn: () => endpoints.payOptions(p), staleTime: 0 });
  const offline = useOfflineOptions(options, (today) => {
    const general = client.getQueryData<PayOptions>(qk.payOptions(GENERAL));
    return general ? payFromGeneral(general, p, today) : null;
  });
  return (
    <View style={s.screen}>
      <Stack.Screen options={{ title: t("Pay a supplier") }} />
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

function Form({ o, outboxId }: { o: PayOptions; outboxId?: string }) {
  const t = useT();
  const router = useRouter();
  // Opened from Waiting to send: the saved form and its key.
  const [saved] = useState(() => savedItem(outboxId, "supplierPayment"));
  const [d, setD] = useState<PayDraft>((saved?.body as PayDraft | undefined) ?? o.draft);
  const [requestKey] = useState(() => saved?.requestKey ?? newRequestKey());
  const [picker, setPicker] = useState<"supplier" | "bill" | "account" | null>(null);
  const set = (patch: Partial<PayDraft>) => setD((x) => ({ ...x, ...patch }));
  const { allowLeave } = useDiscardGuard(isDirty(o.draft, d));

  const standalone = o.standalone;
  const supplier = o.suppliers.find((x) => x.id === d.supplierId);
  const bill = standalone ?? supplier?.bills.find((b) => b.id === d.expenseId);
  const account = o.accounts.find((a) => a.id === d.accountId);
  const owed = bill ? bill.unpaid : (supplier?.due ?? 0);
  const extra = paidInAdvance(d.amount, owed);

  // Choosing a supplier fills what is owed to them; choosing a bill fills what is unpaid on it.
  const pickSupplier = (id: string) => {
    const sp = o.suppliers.find((x) => x.id === id);
    set({ supplierId: id, expenseId: "", amount: sp && sp.due > 0 ? String(sp.due) : "" });
  };
  const pickBill = (id: string) => {
    const b = supplier?.bills.find((x) => x.id === id);
    set({ expenseId: id, amount: b ? String(b.unpaid) : supplier && supplier.due > 0 ? String(supplier.due) : d.amount });
  };

  const body = (): PayDraft => (standalone ? { ...d, supplierId: "", expenseId: standalone.id } : d);
  const later = () =>
    offerSaveLater({
      t,
      kind: "supplierPayment",
      body: body(),
      requestKey,
      label: supplier?.name ?? (standalone ? billLabel(standalone, t) : t("Supplier payment")),
      amount: parseAmount(d.amount || "0") || 0,
      outboxId: saved?.id,
      onSaved: () => {
        allowLeave();
        router.back();
      },
    });

  const save = useMutation({
    mutationFn: () => endpoints.paySupplier(body(), requestKey),
    onSuccess: async () => {
      doneWithSaved(saved?.id);
      await refreshCosts();
      allowLeave();
      Alert.alert(t("Payment saved"), undefined, [{ text: t("Done"), onPress: () => router.back() }]);
    },
    onError: (e) => (isOfflineError(e) ? later() : Alert.alert(t("Not saved"), errorMessage(e))),
  });

  const onSave = () => {
    const problem = payProblem(d, !!standalone);
    if (problem) return Alert.alert(t("Check the form"), t(problem));
    if (knownOffline()) return later();
    save.mutate();
  };

  return (
    <>
      <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
        {saved?.error ? <Text style={[text.sub, { color: colors.danger }]}>{t("Couldn't send: {msg}", { msg: saved.error })}</Text> : null}
        {standalone ? (
          <View style={s.box}>
            <Text style={text.label}>{t("Paying this expense")}</Text>
            <Text style={[text.row, { fontSize: 15 }]}>{billLabel(standalone, t)}</Text>
            <Text style={text.sub}>{t("{v} unpaid", { v: formatBdt(standalone.unpaid) })}</Text>
          </View>
        ) : (
          <>
            <PickerField
              label={t("Supplier")}
              value={supplier?.name}
              sub={supplier ? t("You owe {v}", { v: formatBdt(supplier.due) }) : undefined}
              placeholder={t("Choose a supplier…")}
              onPress={() => setPicker("supplier")}
            />
            {supplier ? (
              <PickerField
                label={t("For which bill?")}
                value={bill ? billLabel(bill, t) : t("Not one bill: pay the oldest bills first")}
                sub={bill ? t("{v} unpaid", { v: formatBdt(bill.unpaid) }) : undefined}
                onPress={() => setPicker("bill")}
              />
            ) : null}
            {supplier && !bill ? <Text style={text.sub}>{t("It goes to the opening balance first, then the oldest bills.")}</Text> : null}
          </>
        )}
        <FieldRow>
          <Field label={t("Amount paid (৳)")} value={d.amount} onChange={(v) => set({ amount: v })} keyboard="decimal-pad" money />
          <Field label={t("Date (YYYY-MM-DD)")} value={d.dateISO} onChange={(v) => set({ dateISO: v })} />
        </FieldRow>
        {extra > 0 && (supplier || standalone) ? <Text style={[text.sub, { color: colors.amber }]}>{t("{v} more than is owed. It shows as paid in advance.", { v: formatBdt(extra) })}</Text> : null}
        <View style={{ gap: 4 }}>
          <Text style={text.label}>{t("How it was paid")}</Text>
          <ChipRow>
            {METHODS.map((m) => (
              <Chip key={m} label={t(PAYMENT_METHOD_LABEL[m])} on={d.method === m} onPress={() => set({ method: m })} />
            ))}
          </ChipRow>
        </View>
        <Field label={t("Cheque / transaction no. (optional)")} value={d.reference} onChange={(v) => set({ reference: v })} />
        {o.accounts.length ? <PickerField label={t("From which account")} value={account?.name} placeholder={t("optional")} onPress={() => setPicker("account")} /> : null}
        <Field label={t("Notes")} value={d.notes} onChange={(v) => set({ notes: v })} multiline placeholder={t("optional")} />
      </ScrollView>
      <BottomBar>
        <View style={{ flex: 1 }}>
          <Button label={t("Save payment")} busy={save.isPending} onPress={onSave} />
        </View>
      </BottomBar>
      <PickSheet
        title={t("Supplier")}
        visible={picker === "supplier"}
        options={o.suppliers.map((x) => ({ id: x.id, title: x.name, sub: x.due > 0 ? t("You owe {v}", { v: formatBdt(x.due) }) : undefined }))}
        onPick={pickSupplier}
        onClose={() => setPicker(null)}
      />
      <PickSheet
        title={t("For which bill?")}
        search={false}
        visible={picker === "bill"}
        options={[{ id: "", title: t("Not one bill: pay the oldest bills first") }, ...(supplier?.bills ?? []).map((b) => ({ id: b.id, title: billLabel(b, t), sub: t("{v} unpaid", { v: formatBdt(b.unpaid) }) }))]}
        onPick={pickBill}
        onClose={() => setPicker(null)}
      />
      <PickSheet
        title={t("From which account")}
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
  box: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: radius.lg, padding: 14, gap: 2 },
});
