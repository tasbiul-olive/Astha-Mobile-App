import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import type { ExpenseDetail } from "@/api/types";
import { useT } from "@/i18n";
import { formatBdt } from "@/lib/money";
import { openOnWeb } from "@/lib/open-web";
import { colors, space, text } from "@/theme";
import { Button, Card, ErrorView, Loading, Row } from "@/ui";
import { PAYMENT_METHOD_LABEL, shortDate } from "../money/money-logic";
import { expenseTitle } from "./costs-logic";
import { useExpense } from "./use-costs";

/** One expense, read only, with the payments made for it. Changes and deletes are on the website. */
export function ExpenseScreen() {
  const t = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const q = useExpense(id);
  return (
    <View style={s.screen}>
      <Stack.Screen options={{ title: t("Expense") }} />
      {q.isPending ? <Loading /> : q.isError ? <ErrorView error={q.error} onRetry={() => void q.refetch()} retryLabel={t("Try again")} /> : <Body e={q.data} />}
    </View>
  );
}

function Body({ e }: { e: ExpenseDetail }) {
  const t = useT();
  const router = useRouter();
  const unpaid = e.unpaid > 0.009;
  const supplier = e.supplier;
  const job = e.workOrder;
  const rows: { title: string; value: string; onPress?: () => void }[] = [
    { title: t("What"), value: expenseTitle(e) },
    { title: t("Category"), value: e.category },
    { title: t("Date"), value: shortDate(e.dateISO) },
    { title: t("Supplier"), value: supplier?.name ?? "—", onPress: supplier ? () => router.push({ pathname: "/suppliers/[id]", params: { id: supplier.id } }) : undefined },
    { title: t("Job"), value: job?.title ?? t("Overhead"), onPress: job ? () => router.push({ pathname: "/jobs/[id]", params: { id: job.id } }) : undefined },
    ...(e.reference ? [{ title: t("Supplier's bill no."), value: e.reference }] : []),
    ...(e.createdBy ? [{ title: t("Added by"), value: e.createdBy }] : []),
  ];
  const sums = [
    { title: t("Amount"), value: formatBdt(e.amount) },
    { title: t("Paid"), value: formatBdt(e.paid), color: colors.brand },
    { title: t("Unpaid"), value: formatBdt(e.unpaid), color: unpaid ? colors.danger : undefined },
  ];
  return (
    <ScrollView contentContainerStyle={s.body}>
      <Card>
        {rows.map((r, i) => (
          <Row key={r.title} title={r.value} sub={r.title} onPress={r.onPress} last={i === rows.length - 1} />
        ))}
      </Card>
      <Card>
        {sums.map((r, i) => (
          <Row key={r.title} title={r.title} right={<Text style={[text.row, { fontSize: 16 }, r.color ? { color: r.color } : null]}>{r.value}</Text>} last={i === sums.length - 1} />
        ))}
      </Card>
      {unpaid ? (
        <Button icon="cash-outline" label={t("Pay")} onPress={() => router.push({ pathname: "/expenses/pay", params: supplier ? { supplierId: supplier.id, expenseId: e.id } : { expenseId: e.id } })} />
      ) : null}
      <Card title={t("Payments for this bill")}>
        {e.payments.length ? (
          e.payments.map((p, i) => (
            <Row
              key={p.id}
              title={`${t(PAYMENT_METHOD_LABEL[p.method])}${p.reference ? ` ${p.reference}` : ""}`}
              sub={shortDate(p.dateISO)}
              right={<Text style={text.row}>{formatBdt(p.amount)}</Text>}
              last={i === e.payments.length - 1 && !supplier}
            />
          ))
        ) : (
          <Row title={t("No payments for this bill")} last={!supplier} />
        )}
        {supplier ? <Row title={t("Payments to the supplier that were not for one bill go to the oldest bills first. The supplier's ledger shows them.")} last /> : null}
      </Card>
      {e.notes ? (
        <Card title={t("Private notes")}>
          <Row title={e.notes} last />
        </Card>
      ) : null}
      <Button kind="outline" icon="open-outline" label={t("Open on website")} onPress={() => void openOnWeb(`/expenses/${e.id}`)} />
      <Text style={[text.sub, { textAlign: "center" }]}>{t("Change or delete it on the website.")}</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  body: { padding: space.lg, gap: space.md, paddingBottom: 40 },
});
