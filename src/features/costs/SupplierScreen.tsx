import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import type { SupplierDetail } from "@/api/types";
import { useT } from "@/i18n";
import { call } from "@/lib/contact";
import { formatBdt, formatBdtShort } from "@/lib/money";
import { openOnWeb } from "@/lib/open-web";
import { colors, space, text } from "@/theme";
import { Button, Card, ErrorView, Loading, Row, StatTile } from "@/ui";
import { shortDate } from "../money/money-logic";
import { billLabel, ledgerLine } from "./costs-logic";
import { useSupplier } from "./use-costs";

/** One supplier: what you owe, unpaid bills and the ledger. Details are changed on the website. */
export function SupplierScreen() {
  const t = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const q = useSupplier(id);
  return (
    <View style={s.screen}>
      <Stack.Screen options={{ title: q.data?.supplier.name ?? t("Supplier") }} />
      {q.isPending ? (
        <Loading />
      ) : q.isError ? (
        <ErrorView error={q.error} onRetry={() => void q.refetch()} retryLabel={t("Try again")} />
      ) : (
        <Body x={q.data} refreshing={q.isRefetching} onRefresh={() => void q.refetch()} />
      )}
    </View>
  );
}

function Body({ x, refreshing, onRefresh }: { x: SupplierDetail; refreshing: boolean; onRefresh: () => void }) {
  const t = useT();
  const router = useRouter();
  const { supplier: sp, figures: f } = x;
  const advance = f.due < -0.009;
  const about = [sp.category, sp.contactName, sp.email, sp.address?.replace(/\n/g, ", "), sp.isArchived ? t("Archived") : ""].filter(Boolean).join(" · ");

  return (
    <ScrollView contentContainerStyle={s.body} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.brand]} />}>
      {about ? <Text style={text.sub}>{about}</Text> : null}
      <View style={s.tiles}>
        <StatTile label={t("Opening balance")} value={formatBdtShort(f.opening)} />
        <StatTile label={t("Bills")} value={formatBdtShort(f.billed)} />
      </View>
      <View style={s.tiles}>
        <StatTile label={t("Paid")} value={formatBdtShort(f.paid)} />
        <StatTile dark label={advance ? t("Paid in advance") : t("You owe")} value={formatBdtShort(Math.abs(f.due))} />
      </View>
      <View style={s.buttons}>
        <View style={{ flex: 1 }}>
          <Button small icon="cash-outline" label={t("Pay supplier")} onPress={() => router.push({ pathname: "/expenses/pay", params: { supplierId: sp.id } })} />
        </View>
        <View style={{ flex: 1 }}>
          <Button small kind="outline" icon="receipt-outline" label={t("Add a cost")} onPress={() => router.push({ pathname: "/expenses/new", params: { supplierId: sp.id } })} />
        </View>
      </View>
      {sp.phone ? <Button small kind="ghost" icon="call-outline" label={t("Call {phone}", { phone: sp.phone })} onPress={() => void call(sp.phone!)} /> : null}

      {x.unpaidBills.length ? (
        <Card title={t("Unpaid bills")}>
          {x.unpaidBills.map((b, i) => (
            <Row
              key={b.id}
              title={billLabel(b, t)}
              sub={formatBdt(b.unpaid)}
              subColor={colors.danger}
              onPress={() => router.push({ pathname: "/expenses/[id]", params: { id: b.id } })}
              right={<Button small kind="outline" label={t("Pay")} onPress={() => router.push({ pathname: "/expenses/pay", params: { supplierId: sp.id, expenseId: b.id } })} />}
              last={i === x.unpaidBills.length - 1}
            />
          ))}
        </Card>
      ) : null}

      <Card title={t("Ledger")}>
        <Row title={t("Opening balance")} sub="—" right={<Text style={text.row}>{formatBdt(f.opening)}</Text>} last={!x.ledger.length} />
        {x.ledger.map((r, i) => {
          const line = ledgerLine(r, t);
          const bill = r.kind === "bill";
          const expenseId = r.expenseId;
          return (
            <Row
              key={`${r.kind}-${i}`}
              title={line.text}
              sub={[shortDate(r.dateISO), line.sub].filter(Boolean).join(" · ")}
              onPress={bill && expenseId ? () => router.push({ pathname: "/expenses/[id]", params: { id: expenseId } }) : undefined}
              right={
                <View style={{ alignItems: "flex-end" }}>
                  <Text style={[text.row, !bill && { color: colors.brand }]}>{bill ? formatBdt(r.amount) : `− ${formatBdt(r.amount)}`}</Text>
                  <Text style={text.sub}>{t("owed {v}", { v: formatBdt(r.balance) })}</Text>
                </View>
              }
              last={i === x.ledger.length - 1}
            />
          );
        })}
      </Card>

      {sp.notes ? (
        <Card title={t("Notes")}>
          <Row title={sp.notes} last />
        </Card>
      ) : null}
      <Button kind="outline" icon="open-outline" label={t("Open on website")} onPress={() => void openOnWeb(`/suppliers/${sp.id}`)} />
      <Text style={[text.sub, { textAlign: "center" }]}>{t("Change the supplier's details, payments or archive on the website.")}</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  body: { padding: space.lg, gap: space.md, paddingBottom: 40 },
  tiles: { flexDirection: "row", gap: space.sm },
  buttons: { flexDirection: "row", gap: space.sm },
});
