import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { endpoints } from "@/api";
import { errorMessage } from "@/api/client";
import { qk, refreshCosts } from "@/api/query";
import type { ExpenseDraft, ExpenseInput, ExpenseOptions, PaymentMethod } from "@/api/types";
import { useT } from "@/i18n";
import { colors, space, text } from "@/theme";
import { useOfflineOptions } from "@/offline/offline-form";
import { GENERAL, expenseFromGeneral } from "@/offline/offline-options";
import { doneWithSaved, isOfflineError, knownOffline, offerSaveLater, savedItem } from "@/offline/save-later";
import { Button, Empty, ErrorView, Loading, OfflineBar } from "@/ui";
import { BottomBar, Chip, ChipRow, Field, FieldRow, PickerField } from "@/ui/forms";
import { PAYMENT_METHOD_LABEL, newRequestKey, parseAmount } from "../money/money-logic";
import { PickSheet } from "../money/PickSheet";
import { costProblem, isDirty } from "./costs-logic";
import { useDiscardGuard, useNewSupplier } from "./use-costs";

const METHODS: PaymentMethod[] = ["BANK_TRANSFER", "CHEQUE", "CASH", "MOBILE_BANKING"];

/** Add a cost: a supplier's bill or any spending, on a job or as overhead, maybe paid on the spot. */
export function AddCostScreen() {
  const t = useT();
  const client = useQueryClient();
  const params = useLocalSearchParams<{ workOrderId?: string; supplierId?: string; outboxId?: string }>();
  const p = { workOrderId: params.workOrderId || undefined, supplierId: params.supplierId || undefined };
  const key = JSON.stringify(p);
  // Always reloaded online; the last copy stays on the phone for offline use.
  const options = useQuery({ queryKey: qk.expenseOptions(key), queryFn: () => endpoints.expenseOptions(p), staleTime: 0 });
  const offline = useOfflineOptions(options, (today) => {
    const general = client.getQueryData<ExpenseOptions>(qk.expenseOptions(GENERAL));
    return general ? expenseFromGeneral(general, p, today) : null;
  });
  return (
    <View style={s.screen}>
      <Stack.Screen options={{ title: t("Add a cost") }} />
      <OfflineBar />
      {offline.state === "ready" ? (
        <Form key={key} o={offline.options} fromJob={!!p.workOrderId} outboxId={params.outboxId || undefined} />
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

type Paid = { paidNow: boolean; paidMethod: PaymentMethod; paidReference: string; paidAccountId: string };

function Form({ o, fromJob, outboxId }: { o: ExpenseOptions; fromJob: boolean; outboxId?: string }) {
  const t = useT();
  const router = useRouter();
  // Opened from Waiting to send: the saved form and its key.
  const [saved] = useState(() => savedItem(outboxId, "expense"));
  const savedBody = saved?.body as ExpenseInput | undefined;
  const [d, setD] = useState<ExpenseDraft>(() => {
    if (!savedBody) return o.draft;
    const { paidNow: _n, paidMethod: _m, paidReference: _r, paidAccountId: _a, ...draft } = savedBody;
    return draft;
  });
  const [paid, setPaid] = useState<Paid>(() =>
    savedBody
      ? { paidNow: savedBody.paidNow, paidMethod: savedBody.paidMethod, paidReference: savedBody.paidReference, paidAccountId: savedBody.paidAccountId }
      : { paidNow: false, paidMethod: "CASH", paidReference: "", paidAccountId: "" },
  );
  const [suppliers, setSuppliers] = useState(o.suppliers);
  // One key per open form: a repeat of the same Save (lost answer, double tap) is saved once.
  const [requestKey] = useState(() => saved?.requestKey ?? newRequestKey());
  const [picker, setPicker] = useState<"job" | "supplier" | "account" | null>(null);
  const set = (patch: Partial<ExpenseDraft>) => setD((x) => ({ ...x, ...patch }));
  const { allowLeave } = useDiscardGuard(isDirty(o.draft, d) || paid.paidNow);

  const job = o.workOrders.find((w) => w.id === d.workOrderId);
  const supplier = suppliers.find((x) => x.id === d.supplierId);
  const account = o.accounts.find((a) => a.id === paid.paidAccountId);

  // A supplier's usual category fills in when none is chosen yet, as on the website.
  const pickSupplier = (id: string) => {
    const sp = suppliers.find((x) => x.id === id);
    setD((x) => ({ ...x, supplierId: id, category: x.category || sp?.category || "" }));
  };

  // Back from "New supplier" with the supplier made: add it to the list and choose it.
  useEffect(
    () =>
      useNewSupplier.subscribe(({ made }) => {
        if (!made) return;
        const label = made.category ? `${made.name} · ${made.category}` : made.name;
        setSuppliers((list) => (list.some((x) => x.id === made.id) ? list : [...list, { id: made.id, label, category: made.category }]));
        setD((x) => ({ ...x, supplierId: made.id, category: x.category || made.category || "" }));
        useNewSupplier.getState().take();
      }),
    [],
  );

  const later = () =>
    offerSaveLater({
      t,
      kind: "expense",
      body: { ...d, ...paid },
      requestKey,
      label: [d.description || d.category, supplier?.label].filter(Boolean).join(" · ") || t("Cost"),
      amount: parseAmount(d.amount || "0") || 0,
      outboxId: saved?.id,
      onSaved: () => {
        allowLeave();
        router.back();
      },
    });

  const save = useMutation({
    mutationFn: () => endpoints.saveExpense({ ...d, ...paid }, requestKey),
    onSuccess: async (res) => {
      doneWithSaved(saved?.id);
      await refreshCosts();
      allowLeave();
      if (fromJob && res.workOrderId) router.back();
      else router.replace({ pathname: "/expenses/[id]", params: { id: res.id } });
      Alert.alert(t("Cost saved"));
    },
    onError: (e) => (isOfflineError(e) ? later() : Alert.alert(t("Not saved"), errorMessage(e))),
  });

  const onSave = () => {
    const problem = costProblem(d);
    if (problem) return Alert.alert(t("Check the form"), t(problem));
    if (knownOffline()) return later();
    save.mutate();
  };

  return (
    <>
      <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
        {saved?.error ? <Text style={[text.sub, { color: colors.danger }]}>{t("Couldn't send: {msg}", { msg: saved.error })}</Text> : null}
        <PickerField label={t("For which job?")} value={job?.label ?? t("Not for a job (overhead: rent, salary, office…)")} onPress={() => setPicker("job")} />
        <PickerField label={t("Supplier")} value={supplier?.label ?? t("No supplier (paid on the spot)")} onPress={() => setPicker("supplier")} />
        <View style={{ alignItems: "flex-start", marginTop: -4 }}>
          <Button small kind="ghost" label={t("+ New supplier")} onPress={() => router.push({ pathname: "/suppliers/new", params: { returnTo: "cost" } })} />
        </View>
        <Field label={t("Category")} value={d.category} onChange={(v) => set({ category: v })} placeholder={t("Choose below or type")} />
        <ChipRow>
          {o.categories.map((c) => (
            <Chip key={c} label={t(c)} on={d.category === c} onPress={() => set({ category: c })} />
          ))}
        </ChipRow>
        <Field label={t("What was it?")} value={d.description} onChange={(v) => set({ description: v })} placeholder={t("120gsm offset, 40 reams")} />
        <FieldRow>
          <Field label={t("Amount (৳)")} value={d.amount} onChange={(v) => set({ amount: v })} keyboard="decimal-pad" money />
          <Field label={t("Date (YYYY-MM-DD)")} value={d.dateISO} onChange={(v) => set({ dateISO: v })} />
        </FieldRow>
        <Field label={t("Supplier's bill / memo no. (optional)")} value={d.reference} onChange={(v) => set({ reference: v })} />
        <Field label={t("Private notes")} value={d.notes} onChange={(v) => set({ notes: v })} multiline placeholder={t("optional")} />
        <View style={s.paidRow}>
          <Text style={[text.row, { flex: 1, fontSize: 15 }]}>{t("Already paid in full")}</Text>
          <Switch value={paid.paidNow} onValueChange={(v) => setPaid((x) => ({ ...x, paidNow: v }))} trackColor={{ true: colors.brand }} accessibilityLabel={t("Already paid in full")} />
        </View>
        {paid.paidNow ? (
          <>
            <View style={{ gap: 4 }}>
              <Text style={text.label}>{t("How it was paid")}</Text>
              <ChipRow>
                {METHODS.map((m) => (
                  <Chip key={m} label={t(PAYMENT_METHOD_LABEL[m])} on={paid.paidMethod === m} onPress={() => setPaid((x) => ({ ...x, paidMethod: m }))} />
                ))}
              </ChipRow>
            </View>
            <Field label={t("Cheque / transaction no. (optional)")} value={paid.paidReference} onChange={(v) => setPaid((x) => ({ ...x, paidReference: v }))} />
            {o.accounts.length ? <PickerField label={t("From which account")} value={account?.name} placeholder={t("optional")} onPress={() => setPicker("account")} /> : null}
          </>
        ) : null}
      </ScrollView>
      <BottomBar>
        <View style={{ flex: 1 }}>
          <Button label={t("Save expense")} busy={save.isPending} onPress={onSave} />
        </View>
      </BottomBar>
      <PickSheet
        title={t("For which job?")}
        visible={picker === "job"}
        options={[{ id: "", title: t("Not for a job (overhead: rent, salary, office…)") }, ...o.workOrders.map((w) => ({ id: w.id, title: w.label }))]}
        onPick={(id) => set({ workOrderId: id })}
        onClose={() => setPicker(null)}
      />
      <PickSheet
        title={t("Supplier")}
        visible={picker === "supplier"}
        options={[{ id: "", title: t("No supplier (paid on the spot)") }, ...suppliers.map((x) => ({ id: x.id, title: x.label }))]}
        onPick={(id) => pickSupplier(id)}
        onClose={() => setPicker(null)}
      />
      <PickSheet
        title={t("From which account")}
        search={false}
        visible={picker === "account"}
        options={[{ id: "", title: t("No account") }, ...o.accounts.map((a) => ({ id: a.id, title: a.name }))]}
        onPick={(id) => setPaid((x) => ({ ...x, paidAccountId: id }))}
        onClose={() => setPicker(null)}
      />
    </>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  body: { padding: space.lg, gap: space.md, paddingBottom: 40 },
  paidRow: { flexDirection: "row", alignItems: "center", gap: space.sm, minHeight: 44 },
});
