import { useMutation, useQuery } from "@tanstack/react-query";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { endpoints } from "@/api";
import { errorMessage } from "@/api/client";
import { qk, refreshMoney } from "@/api/query";
import type { ChequeInput, ChequeOptions } from "@/api/types";
import { useT } from "@/i18n";
import { doneWithSaved, isOfflineError, knownOffline, offerSaveLater, savedItem } from "@/offline/save-later";
import { colors, space, text } from "@/theme";
import { Button, ErrorView, Loading, OfflineBar } from "@/ui";
import { BottomBar, Field, FieldRow, PickerField } from "@/ui/forms";
import { localISO, newRequestKey, parseAmount } from "./money-logic";
import { PickSheet } from "./PickSheet";

/** Add a cheque that came in. It starts as "to deposit". */
export function ChequeFormScreen() {
  const t = useT();
  const { outboxId } = useLocalSearchParams<{ outboxId?: string }>();
  const options = useQuery({ queryKey: qk.chequeOptions, queryFn: endpoints.chequeOptions });
  return (
    <View style={s.screen}>
      <Stack.Screen options={{ title: t("Add cheque") }} />
      <OfflineBar />
      {/* The last list of clients saved on the phone is enough to fill this form offline. */}
      {options.data ? (
        <Form o={options.data} outboxId={outboxId || undefined} />
      ) : options.isPending ? (
        <Loading />
      ) : (
        <ErrorView error={options.error} onRetry={() => void options.refetch()} retryLabel={t("Try again")} />
      )}
    </View>
  );
}

function Form({ o, outboxId }: { o: ChequeOptions; outboxId?: string }) {
  const t = useT();
  const router = useRouter();
  // Opened from Waiting to send: the saved form and its key.
  const [saved] = useState(() => savedItem(outboxId, "cheque"));
  const [requestKey] = useState(() => saved?.requestKey ?? newRequestKey());
  const [picker, setPicker] = useState<"client" | "job" | null>(null);
  const [d, setD] = useState<ChequeInput>(
    () => (saved?.body as ChequeInput | undefined) ?? { clientId: "", workOrderId: "", chequeNo: "", bank: "", amount: "", chequeISO: "", receivedISO: localISO(), notes: "" },
  );
  const set = (patch: Partial<ChequeInput>) => setD((x) => ({ ...x, ...patch }));
  const client = o.clients.find((c) => c.id === d.clientId);
  const jobs = o.jobs.filter((j) => j.clientId === d.clientId);
  const job = jobs.find((j) => j.id === d.workOrderId);

  const later = () =>
    offerSaveLater({
      t,
      kind: "cheque",
      body: d,
      requestKey,
      label: [client?.name, d.bank, d.chequeNo].filter(Boolean).join(" · ") || t("Cheque"),
      amount: parseAmount(d.amount || "0") || 0,
      outboxId: saved?.id,
      onSaved: () => router.back(),
    });

  const save = useMutation({
    mutationFn: () => endpoints.saveCheque(d, requestKey),
    onSuccess: async () => {
      doneWithSaved(saved?.id);
      await refreshMoney();
      router.back();
    },
    onError: (e) => (isOfflineError(e) ? later() : Alert.alert(t("Not saved"), errorMessage(e))),
  });

  const onSave = () => {
    if (!d.clientId) return Alert.alert(t("Check the form"), t("Choose the client who gave the cheque."));
    if (knownOffline()) return later();
    save.mutate();
  };

  return (
    <>
      <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
        {saved?.error ? <Text style={[text.sub, { color: colors.danger }]}>{t("Couldn't send: {msg}", { msg: saved.error })}</Text> : null}
        <PickerField label={t("Client")} value={client?.name} placeholder={t("Choose a client")} onPress={() => setPicker("client")} />
        {d.clientId ? <PickerField label={t("Work order")} value={job?.label} placeholder={t("optional")} onPress={() => setPicker("job")} /> : null}
        <FieldRow>
          <Field label={t("Cheque number")} value={d.chequeNo} onChange={(v) => set({ chequeNo: v })} />
          <Field label={t("Bank")} value={d.bank} onChange={(v) => set({ bank: v })} />
        </FieldRow>
        <Field label={t("Amount (৳)")} value={d.amount} onChange={(v) => set({ amount: v })} keyboard="decimal-pad" money />
        <FieldRow>
          <Field label={t("Date on the cheque")} value={d.chequeISO} onChange={(v) => set({ chequeISO: v })} placeholder="YYYY-MM-DD" />
          <Field label={t("Date received")} value={d.receivedISO} onChange={(v) => set({ receivedISO: v })} placeholder="YYYY-MM-DD" />
        </FieldRow>
        <Field label={t("Notes")} value={d.notes} onChange={(v) => set({ notes: v })} multiline placeholder={t("optional")} />
      </ScrollView>
      <BottomBar>
        <View style={{ flex: 1 }}>
          <Button label={t("Save cheque")} busy={save.isPending} onPress={onSave} />
        </View>
      </BottomBar>
      <PickSheet
        title={t("Choose a client")}
        visible={picker === "client"}
        options={o.clients.map((c) => ({ id: c.id, title: c.name }))}
        onPick={(id) => set({ clientId: id, workOrderId: id === d.clientId ? d.workOrderId : "" })}
        onClose={() => setPicker(null)}
      />
      <PickSheet
        title={t("Work order")}
        visible={picker === "job"}
        options={[{ id: "", title: t("No work order") }, ...jobs.map((j) => ({ id: j.id, title: j.label }))]}
        onPick={(id) => set({ workOrderId: id })}
        onClose={() => setPicker(null)}
      />
    </>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  body: { padding: space.lg, gap: space.md, paddingBottom: 40 },
});
