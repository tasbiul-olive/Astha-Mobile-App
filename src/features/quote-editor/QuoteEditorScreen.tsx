import Ionicons from "@expo/vector-icons/Ionicons";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { endpoints } from "@/api";
import { errorMessage } from "@/api/client";
import { qk, refreshSales } from "@/api/query";
import type { QuoteOptions } from "@/api/types";
import { useAuth } from "@/auth/store";
import { useT } from "@/i18n";
import { formatBdt } from "@/lib/money";
import { colors, radius, space, text } from "@/theme";
import { Button, Card, ErrorView, Loading, Row } from "@/ui";
import { Badge, BottomBar, Chip, ChipRow, Field, FieldRow, PickerField, SectionLabel, TotalLine } from "@/ui/forms";
import { useQuote } from "../quotes/use-quotes";
import { CatalogSheet } from "./CatalogSheet";
import { ClientPickerSheet } from "./ClientPickerSheet";
import { ItemSheet } from "./ItemSheet";
import { blankItem, costing, formFromQuote, itemFromProduct, lineAmount, stepProblem, toInput, totals, withClient, type EditForm, type EditItem } from "./state";

const STEPS = ["Client", "Items", "Review"];

/** New quotation (no id) or changes to one (id): three steps, saved by the website's own code. */
export function QuoteEditorScreen({ editId }: { editId?: string }) {
  const t = useT();
  const { clientId } = useLocalSearchParams<{ clientId?: string }>();
  const options = useQuery({ queryKey: qk.quoteOptions, queryFn: endpoints.quoteOptions });
  const existing = useQuote(editId ?? "");
  const [form, setForm] = useState<EditForm | null>(null);

  // Start the form once the options (and, when changing a quotation, the quotation) have loaded.
  // Set during render rather than in an effect; it runs once because form is no longer null after.
  if (!form && options.data) {
    const start = startForm(options.data, editId, existing.data, clientId);
    if (start) setForm(start);
  }

  const title = editId ? t("Change quotation") : t("New quotation");
  if (options.isError) return <ErrorView error={options.error} onRetry={() => options.refetch()} retryLabel={t("Try again")} />;
  if (editId && existing.isError) return <ErrorView error={existing.error} onRetry={() => existing.refetch()} retryLabel={t("Try again")} />;
  if (!form || !options.data) {
    return (
      <>
        <Stack.Screen options={{ title }} />
        <Loading />
      </>
    );
  }
  return <Editor title={title} editId={editId} options={options.data} form={form} setForm={(f) => setForm(f)} />;
}

function Editor({ title, editId, options, form, setForm }: { title: string; editId?: string; options: QuoteOptions; form: EditForm; setForm: (f: EditForm) => void }) {
  const t = useT();
  const router = useRouter();
  const isAdmin = useAuth((s) => s.user?.role === "ADMIN");
  const [step, setStep] = useState(editId ? 1 : 0);
  const [pickClient, setPickClient] = useState(false);
  const [catalog, setCatalog] = useState(false);
  const [editing, setEditing] = useState<EditItem | null>(null);
  const set = <K extends keyof EditForm>(k: K, v: EditForm[K]) => setForm({ ...form, [k]: v });
  const client = options.clients.find((c) => c.id === form.clientId);
  const sums = totals(form);
  const cost = isAdmin ? costing(form) : null;
  const problem = stepProblem(form, step);

  const save = useMutation({
    mutationFn: () => (editId ? endpoints.updateQuote(editId, toInput(form, isAdmin)) : endpoints.createQuote(toInput(form, isAdmin))),
    onSuccess: async (r) => {
      await refreshSales();
      router.replace({ pathname: "/quotations/[id]", params: { id: r.id } });
    },
    onError: (e) => Alert.alert(t("Not saved"), errorMessage(e)),
  });

  const next = () => {
    if (problem) return Alert.alert(t("Check the form"), t(problem));
    if (step < 2) setStep(step + 1);
    else save.mutate();
  };

  return (
    <View style={s.screen}>
      <Stack.Screen options={{ title }} />
      <View style={s.steps} accessibilityRole="tablist">
        {STEPS.map((name, i) => (
          <Pressable key={name} onPress={() => i < step && setStep(i)} accessibilityRole="tab" accessibilityState={{ selected: i === step }} style={{ flex: 1, gap: 6 }}>
            <View style={[s.stepBar, i <= step && { backgroundColor: colors.brand }]} />
            <Text style={[text.sub, i === step && { color: colors.ink, fontWeight: "700" }]}>
              {i + 1} · {t(name)}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
        {step === 0 ? (
          <>
            <PickerField label={t("Client")} value={client?.name} sub={client?.address} placeholder={t("Choose a client")} onPress={() => setPickClient(true)} />
            <SectionLabel>{t("Pad")}</SectionLabel>
            <ChipRow>
              {options.pads.map((p) => (
                <Chip key={p.id} label={p.name} on={form.letterheadId === p.id} onPress={() => set("letterheadId", p.id)} />
              ))}
            </ChipRow>
            <Field label={t("Subject")} value={form.subject} onChange={(v) => set("subject", v)} placeholder={t("Quotation for …")} />
            <FieldRow>
              <Field label={t("Date (YYYY-MM-DD)")} value={form.dateISO} onChange={(v) => set("dateISO", v)} />
              <Field label={t("Valid for (days)")} value={form.validityDays} onChange={(v) => set("validityDays", v)} keyboard="numeric" />
            </FieldRow>
            <SectionLabel>{t("Printed as")}</SectionLabel>
            <Field label={t("To (name)")} value={form.toName} onChange={(v) => set("toName", v)} />
            <Field label={t("Designation")} value={form.toDesignation} onChange={(v) => set("toDesignation", v)} />
            <Field label={t("Address")} value={form.toAddress} onChange={(v) => set("toAddress", v)} multiline />
          </>
        ) : null}

        {step === 1 ? (
          <>
            {form.items.map((it) => (
              <Pressable key={it.key} onPress={() => setEditing(it)} accessibilityRole="button" style={s.item}>
                <View style={{ flexDirection: "row", gap: space.sm }}>
                  <View style={{ flex: 1 }}>
                    <Text style={[text.row, { fontSize: 15 }]}>{it.title || t("New item")}</Text>
                    {it.specification ? (
                      <Text style={text.sub} numberOfLines={2}>
                        {it.specification}
                      </Text>
                    ) : null}
                  </View>
                  <Ionicons name="create-outline" size={20} color={colors.muted} />
                </View>
                <View style={{ flexDirection: "row", alignItems: "baseline", marginTop: 8 }}>
                  <Text style={[text.body, { flex: 1 }]}>
                    {it.quantity || "0"} {it.unit} × {formatBdt(Number(it.rate.replace(/,/g, "")) || 0, 2)}
                  </Text>
                  <Text style={s.amount}>{formatBdt(lineAmount(it))}</Text>
                </View>
                {isAdmin && it.unitCost ? (
                  <View style={{ marginTop: 8 }}>
                    <Badge
                      tone="green"
                      label={t("My cost {v} · margin {m}%", {
                        v: formatBdt(Number(it.unitCost) || 0, 2),
                        m: Number(it.rate) ? Math.round(((Number(it.rate) - Number(it.unitCost)) / Number(it.rate)) * 100) : 0,
                      })}
                    />
                  </View>
                ) : null}
              </Pressable>
            ))}
            <View style={{ flexDirection: "row", gap: space.sm }}>
              <View style={{ flex: 1 }}>
                <Button kind="outline" icon="albums-outline" label={t("Catalog")} onPress={() => setCatalog(true)} />
              </View>
              <View style={{ flex: 1 }}>
                <Button kind="ghost" icon="add" label={t("Type an item")} onPress={() => setEditing(blankItem())} />
              </View>
            </View>
          </>
        ) : null}

        {step === 2 ? (
          <>
            <Card title={client?.name ?? ""}>
              {form.items.map((it, i) => (
                <Row key={it.key} title={it.title} sub={`${it.quantity} ${it.unit} × ${it.rate}`} right={<Text style={s.amount}>{formatBdt(lineAmount(it))}</Text>} last={i === form.items.length - 1} />
              ))}
            </Card>
            <FieldRow>
              <Field label={t("Discount (৳)")} value={form.discount} onChange={(v) => set("discount", v)} keyboard="decimal-pad" />
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={text.label}>{t("Prices exclude VAT")}</Text>
                <Switch value={form.pricesExcludeVat} onValueChange={(v) => set("pricesExcludeVat", v)} trackColor={{ true: colors.brand }} accessibilityLabel={t("Prices exclude VAT")} />
              </View>
            </FieldRow>
            <View style={s.totalBox}>
              <TotalLine label={t("Subtotal")} value={formatBdt(sums.subtotal)} />
              {sums.discount ? <TotalLine label={t("Discount")} value={`− ${formatBdt(sums.discount)}`} /> : null}
              <TotalLine label={t("Total")} value={formatBdt(sums.total)} strong />
              {cost ? <TotalLine label={t("My cost · profit")} value={`${formatBdt(cost.cost)} · ${cost.margin}%`} color={colors.brand} /> : null}
            </View>
            <SectionLabel>{t("Terms")}</SectionLabel>
            {form.terms.map((term, i) => (
              <View key={i} style={{ flexDirection: "row", gap: space.sm, alignItems: "flex-start" }}>
                <View style={{ flex: 1 }}>
                  <Field label={`${i + 1}`} value={term} onChange={(v) => set("terms", form.terms.map((x, j) => (j === i ? v : x)))} multiline />
                </View>
                <Pressable onPress={() => set("terms", form.terms.filter((_, j) => j !== i))} accessibilityRole="button" accessibilityLabel={t("Remove")} style={{ paddingTop: 30, padding: 8 }}>
                  <Ionicons name="trash-outline" size={20} color={colors.danger} />
                </Pressable>
              </View>
            ))}
            <Button kind="ghost" icon="add" label={t("+ Add term")} onPress={() => set("terms", [...form.terms, ""])} />
          </>
        ) : null}
      </ScrollView>

      <BottomBar
        top={
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" }}>
            <Text style={text.sub}>{t("{n} items · total", { n: form.items.length })}</Text>
            <Text style={[text.title, { fontSize: 20 }]}>{formatBdt(sums.total)}</Text>
          </View>
        }
      >
        {step > 0 ? (
          <View style={{ flex: 1 }}>
            <Button kind="outline" label={t("Back")} onPress={() => setStep(step - 1)} />
          </View>
        ) : null}
        <View style={{ flex: 2 }}>
          <Button label={step < 2 ? t("Next") : editId ? t("Save changes") : t("Save quotation")} busy={save.isPending} onPress={next} />
        </View>
      </BottomBar>

      <ClientPickerSheet clients={options.clients} visible={pickClient} onClose={() => setPickClient(false)} onPick={(c) => setForm(withClient(form, c))} />
      <CatalogSheet visible={catalog} onClose={() => setCatalog(false)} onAdd={(ps) => set("items", [...form.items, ...ps.map(itemFromProduct)])} />
      <ItemSheet
        item={editing}
        isAdmin={isAdmin}
        onClose={() => setEditing(null)}
        onDelete={(key) => {
          set("items", form.items.filter((x) => x.key !== key));
          setEditing(null);
        }}
        onSave={(it) => {
          const exists = form.items.some((x) => x.key === it.key);
          set("items", exists ? form.items.map((x) => (x.key === it.key ? it : x)) : [...form.items, it]);
          setEditing(null);
        }}
      />
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  steps: { flexDirection: "row", gap: space.sm, paddingHorizontal: space.lg, paddingVertical: 10, backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.line },
  stepBar: { height: 4, borderRadius: 2, backgroundColor: "#c3c9c4" },
  body: { padding: space.lg, gap: space.md, paddingBottom: 40 },
  item: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: radius.lg, padding: 14 },
  amount: { fontSize: 15, fontWeight: "700", color: colors.ink, fontVariant: ["tabular-nums"] },
  totalBox: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: radius.lg, padding: 14 },
});

/** The form to start from: the quotation being changed, or a new one with the defaults (and the client, if one was picked). */
function startForm(
  o: QuoteOptions,
  editId: string | undefined,
  quote: Parameters<typeof formFromQuote>[0] | undefined,
  clientId: string | undefined,
): EditForm | null {
  // Changing a quotation waits until it has loaded.
  if (editId) return quote ? formFromQuote(quote) : null;
  const start: EditForm = {
    letterheadId: o.pads[0]?.id ?? "",
    clientId: "",
    toDesignation: "",
    toName: "",
    toAddress: "",
    subject: "",
    dateISO: o.defaults.dateISO,
    validityDays: String(o.defaults.validityDays),
    pricesExcludeVat: o.defaults.pricesExcludeVat,
    discount: "",
    terms: o.defaults.terms,
    notes: "",
    items: [],
  };
  const c = o.clients.find((x) => x.id === clientId);
  return c ? withClient(start, c) : start;
}
