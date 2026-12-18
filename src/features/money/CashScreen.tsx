import { Stack } from "expo-router";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import type { CashBook } from "@/api/types";
import { useT } from "@/i18n";
import { formatBdt } from "@/lib/money";
import { colors, space, text } from "@/theme";
import { Card, ErrorView, Loading, Row, StatTile } from "@/ui";
import { TotalLine } from "@/ui/forms";
import { useCashBook } from "./use-money";

const KIND = { BANK: "Bank", CASH: "Cash", MOBILE: "Mobile" } as const;

/** Cash and bank, read only. The server answers admin_only to staff, and that message is shown. */
export function CashScreen() {
  const t = useT();
  const q = useCashBook();
  return (
    <View style={s.screen}>
      <Stack.Screen options={{ title: t("Cash and bank") }} />
      {q.isPending ? (
        <Loading />
      ) : q.isError ? (
        <ErrorView error={q.error} onRetry={() => void q.refetch()} retryLabel={t("Try again")} />
      ) : (
        <ScrollView contentContainerStyle={s.body} refreshControl={<RefreshControl refreshing={q.isRefetching} onRefresh={() => void q.refetch()} colors={[colors.brand]} />}>
          <Body b={q.data} />
        </ScrollView>
      )}
    </View>
  );
}

function Body({ b }: { b: CashBook }) {
  const t = useT();
  return (
    <>
      <View style={{ flexDirection: "row", gap: space.sm }}>
        <StatTile dark label={t("Total in all accounts")} value={formatBdt(b.total)} />
      </View>
      <Card title={t("Accounts")}>
        {b.accounts.map((a, i) => (
          <Row key={a.id} title={a.name} sub={t(KIND[a.kind])} right={<Text style={text.row}>{formatBdt(a.balance)}</Text>} last={i === b.accounts.length - 1} />
        ))}
      </Card>
      {b.forecast.map((f) => (
        <Card key={f.label} title={t(f.label)}>
          <View style={{ padding: 14, paddingTop: 0 }}>
            <TotalLine label={t("Expected in")} value={formatBdt(f.moneyIn)} color={colors.brand} />
            <TotalLine label={t("Expected out")} value={`− ${formatBdt(f.moneyOut)}`} />
            <TotalLine label={t("Balance after")} value={formatBdt(f.balanceAfter)} strong color={f.balanceAfter < 0 ? colors.danger : undefined} />
          </View>
        </Card>
      ))}
      <Text style={text.sub}>{t("Money in: unpaid bills on the date each client usually pays (late ones in the first 30 days). Money out: unpaid supplier bills, 30 days after their date. Cheques in hand: {amount} ({n}), already part of the unpaid bills.", { amount: formatBdt(b.inHand.cheques), n: b.inHand.count })}</Text>
    </>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  body: { padding: space.lg, gap: space.md, paddingBottom: 40 },
});
