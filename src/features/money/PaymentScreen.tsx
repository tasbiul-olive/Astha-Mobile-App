import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import type { PaymentDetail } from "@/api/types";
import { useT } from "@/i18n";
import { formatBdt } from "@/lib/money";
import { openOnWeb } from "@/lib/open-web";
import { colors, space, text } from "@/theme";
import { Button, Card, ErrorView, Loading, Row } from "@/ui";
import { PAYMENT_METHOD_LABEL, shortDate } from "./money-logic";
import { paymentFor } from "./MoneyScreen";
import { usePayment } from "./use-money";

/** One payment, read only. Changes are made on the website. */
export function PaymentScreen() {
  const t = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const q = usePayment(id);
  return (
    <View style={s.screen}>
      <Stack.Screen options={{ title: t("Payment") }} />
      {q.isPending ? <Loading /> : q.isError ? <ErrorView error={q.error} onRetry={() => void q.refetch()} retryLabel={t("Try again")} /> : <Body p={q.data} />}
    </View>
  );
}

function Body({ p }: { p: PaymentDetail }) {
  const t = useT();
  const router = useRouter();
  const wo = p.workOrder;
  const rows: { title: string; value: string; onPress?: () => void }[] = [
    { title: t("Client"), value: p.client.name },
    ...(wo ? [{ title: t("Work order"), value: `${wo.number} · ${wo.title}`, onPress: () => router.push({ pathname: "/jobs/[id]", params: { id: wo.id } }) }] : []),
    { title: t("For"), value: paymentFor(p, t) },
    { title: t("Date"), value: shortDate(p.dateISO) },
    { title: t("How"), value: t(PAYMENT_METHOD_LABEL[p.method]) },
    ...(p.reference ? [{ title: t("Reference"), value: p.reference }] : []),
    ...(p.account ? [{ title: t("Into account"), value: p.account.name }] : []),
    ...(p.createdBy ? [{ title: t("Recorded by"), value: p.createdBy }] : []),
  ];
  const sums = [
    { title: t("Amount settled"), value: formatBdt(p.grossAmount) },
    { title: t("VAT deducted (VDS)"), value: formatBdt(p.vatDeducted) },
    { title: t("AIT deducted"), value: formatBdt(p.aitDeducted) },
    { title: t("Retention / security kept"), value: formatBdt(p.retentionHeld) },
    { title: t("Reached the bank"), value: formatBdt(p.netReceived) },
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
          <Row key={r.title} title={r.title} right={<Text style={[text.row, i === sums.length - 1 && { fontSize: 16 }]}>{r.value}</Text>} last={i === sums.length - 1} />
        ))}
      </Card>
      {p.notes ? (
        <Card title={t("Notes")}>
          <Row title={p.notes} last />
        </Card>
      ) : null}
      <Button kind="outline" icon="open-outline" label={t("Open on website")} onPress={() => void openOnWeb(`/payments/${p.id}`)} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  body: { padding: space.lg, gap: space.md, paddingBottom: 40 },
});
