import { useMutation, useQuery } from "@tanstack/react-query";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { endpoints } from "@/api";
import { errorMessage } from "@/api/client";
import { refreshSales } from "@/api/query";
import type { ChallanDraft } from "@/api/types";
import { useT } from "@/i18n";
import { openOnWeb } from "@/lib/open-web";
import { colors, radius, space, text } from "@/theme";
import { Button, ErrorView, Loading } from "@/ui";
import { BottomBar, Field, FieldRow } from "@/ui/forms";
import { Stepper } from "./Stepper";
import { qty } from "./use-jobs";

/** New challan: quantities to deliver now (filled with what is still to deliver), saved by the website's code. */
export function ChallanScreen() {
  const t = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const draft = useQuery({ queryKey: ["jobs", "challan-draft", id], queryFn: () => endpoints.challanDraft(id), staleTime: 0 });
  return (
    <View style={s.screen}>
      <Stack.Screen options={{ title: t("New challan") }} />
      {draft.isPending ? <Loading /> : draft.isError ? <ErrorView error={draft.error} onRetry={() => draft.refetch()} retryLabel={t("Try again")} /> : <Form d={draft.data} />}
    </View>
  );
}

function Form({ d }: { d: ChallanDraft }) {
  const t = useT();
  const router = useRouter();
  const [dateISO, setDate] = useState(d.dateISO);
  const [subject, setSubject] = useState(d.subject);
  const [notes, setNotes] = useState("");
  const [qtys, setQtys] = useState(() => d.items.map((it) => String(it.quantity)));
  // A fresh draft from the server resets the quantities, as before, but during render instead of in an effect.
  const [shownDraft, setShownDraft] = useState(d);
  if (shownDraft !== d) {
    setShownDraft(d);
    setQtys(d.items.map((it) => String(it.quantity)));
  }

  const save = useMutation({
    mutationFn: () =>
      endpoints.saveChallan({
        workOrderId: d.workOrder.id,
        dateISO,
        subject,
        description: "",
        notes,
        items: d.items.map((it, i) => ({
          workOrderItemId: it.workOrderItemId,
          title: it.title,
          specification: it.specification,
          ...(it.specDoc ? { specDoc: it.specDoc } : {}),
          quantity: qtys[i] ?? "0",
          unit: it.unit,
        })),
      }),
    onSuccess: async (r) => {
      await refreshSales();
      Alert.alert(t("Challan saved"), t("Print it and get the client's signature. Add a photo of the signed copy to the job on the website."), [
        { text: t("Print on website"), onPress: () => openOnWeb(`/challans/${r.id}`) },
        { text: t("Done"), onPress: () => router.back() },
      ]);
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
        <FieldRow>
          <Field label={t("Date (YYYY-MM-DD)")} value={dateISO} onChange={setDate} />
        </FieldRow>
        <Field label={t("Subject")} value={subject} onChange={setSubject} />
        {d.items.map((it, i) => (
          <View key={it.workOrderItemId} style={s.line}>
            <Text style={[text.row, { fontSize: 15 }]}>{it.title}</Text>
            <Text style={text.sub}>{t("Ordered {o} · delivered before {d} {u}", { o: qty(it.ordered), d: qty(it.deliveredBefore), u: it.unit })}</Text>
            <View style={{ flexDirection: "row", alignItems: "center", marginTop: 10 }}>
              <Text style={[text.body, { flex: 1, color: colors.muted }]}>{t("This challan")}</Text>
              <Stepper label={it.title} value={qtys[i] ?? "0"} onChange={(v) => setQtys((x) => x.map((q, k) => (k === i ? v : q)))} />
            </View>
          </View>
        ))}
        <Field label={t("Received by / note")} value={notes} onChange={setNotes} />
      </ScrollView>
      <BottomBar>
        <View style={{ flex: 1 }}>
          <Button label={t("Save challan")} busy={save.isPending} onPress={() => save.mutate()} />
        </View>
      </BottomBar>
    </>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  body: { padding: space.lg, gap: space.md, paddingBottom: 40 },
  line: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: radius.lg, padding: 14 },
});
