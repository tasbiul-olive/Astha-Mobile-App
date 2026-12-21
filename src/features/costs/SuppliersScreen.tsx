import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from "react-native";
import type { SupplierRow } from "@/api/types";
import { useT } from "@/i18n";
import { call } from "@/lib/contact";
import { formatBdt } from "@/lib/money";
import { colors, radius, space, text } from "@/theme";
import { Button, Empty, ErrorView, Loading } from "@/ui";
import { shortDate } from "../money/money-logic";
import { dueText } from "./costs-logic";
import { useSuppliers } from "./use-costs";

/** Who you buy from, and how much you still owe each of them. */
export function SuppliersScreen() {
  const t = useT();
  const router = useRouter();
  const [typed, setTyped] = useState("");
  const [q, setQ] = useState("");
  const list = useSuppliers(q);
  const data = list.data;

  return (
    <View style={s.screen}>
      <Stack.Screen options={{ title: t("Suppliers") }} />
      <FlatList
        data={data?.items ?? []}
        keyExtractor={(x) => x.id}
        contentContainerStyle={s.list}
        ListHeaderComponent={
          <View style={{ gap: space.md }}>
            {data ? (
              <View style={s.box}>
                <Text style={text.label}>{t("You owe suppliers")}</Text>
                <Text style={[text.heading, data.totalDue > 0 && { color: colors.danger }]}>{formatBdt(data.totalDue)}</Text>
                <Text style={text.sub}>{data.owing === 1 ? t("1 supplier with dues") : t("{n} suppliers with dues", { n: data.owing })}</Text>
              </View>
            ) : null}
            <View style={{ flexDirection: "row", gap: space.sm }}>
              <View style={{ flex: 1 }}>
                <Button small kind="outline" icon="cash-outline" label={t("Pay a supplier")} onPress={() => router.push("/expenses/pay")} />
              </View>
              <View style={{ flex: 1 }}>
                <Button small kind="outline" icon="add" label={t("New supplier")} onPress={() => router.push("/suppliers/new")} />
              </View>
            </View>
            <TextInput
              value={typed}
              onChangeText={setTyped}
              onSubmitEditing={() => setQ(typed.trim())}
              returnKeyType="search"
              placeholder={t("Name, what they supply or phone")}
              placeholderTextColor={colors.muted}
              accessibilityLabel={t("Search suppliers")}
              style={s.search}
            />
          </View>
        }
        ListEmptyComponent={
          list.isPending ? <Loading /> : list.isError ? <ErrorView error={list.error} onRetry={() => void list.refetch()} retryLabel={t("Try again")} /> : <Empty message={t(q ? "No suppliers match" : "No suppliers yet")} />
        }
        refreshControl={<RefreshControl refreshing={list.isRefetching} onRefresh={() => void list.refetch()} colors={[colors.brand]} />}
        renderItem={({ item }) => <SupplierCard x={item} />}
      />
    </View>
  );
}

function SupplierCard({ x }: { x: SupplierRow }) {
  const t = useT();
  const router = useRouter();
  const due = dueText(x.due, t);
  return (
    <Pressable onPress={() => router.push({ pathname: "/suppliers/[id]", params: { id: x.id } })} accessibilityRole="button" style={({ pressed }) => [s.card, pressed && { opacity: 0.7 }]}>
      <View style={s.top}>
        <Text style={[text.row, { fontSize: 15, flex: 1 }]} numberOfLines={1}>
          {x.name}
        </Text>
        <Text style={[text.row, { fontSize: 15 }, due.owing && { color: colors.danger }]}>{due.text}</Text>
      </View>
      <View style={[s.top, { marginTop: 2 }]}>
        <Text style={[text.sub, { flex: 1 }]} numberOfLines={1}>
          {[x.category, x.lastBillISO ? t("last bill {d}", { d: shortDate(x.lastBillISO) }) : ""].filter(Boolean).join(" · ")}
        </Text>
        {x.phone ? (
          <Pressable onPress={() => void call(x.phone!)} accessibilityRole="button" accessibilityLabel={t("Call {name}", { name: x.name })} hitSlop={10}>
            <Text style={[text.sub, { color: colors.brand, fontWeight: "600" }]}>{x.phone}</Text>
          </Pressable>
        ) : null}
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  list: { padding: space.lg, gap: space.sm, paddingBottom: 40 },
  box: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: radius.lg, padding: 14, gap: 2 },
  search: { height: 44, borderWidth: 1, borderColor: colors.field, borderRadius: radius.sm, backgroundColor: colors.white, paddingHorizontal: 12, fontSize: 15, color: colors.ink },
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: radius.lg, padding: 14 },
  top: { flexDirection: "row", alignItems: "center", gap: space.sm },
});
