import { useRouter } from "expo-router";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { Today, TodayItem, TodaySectionKey } from "@/api/types";
import { useAuth } from "@/auth/store";
import { useT } from "@/i18n";
import { shortDay } from "@/lib/dates";
import { formatBdt, formatBdtShort } from "@/lib/money";
import { openHref } from "@/lib/open-href";
import { colors, space, text } from "@/theme";
import { OutboxLine } from "@/features/outbox/OutboxLine";
import { Button, Card, ErrorView, IconButton, Loading, OfflineBar, Row, StatTile } from "@/ui";
import { useToday, useUnreadCount } from "./use-today";

const TITLE_COLORS: Partial<Record<TodaySectionKey, string>> = { approvals: colors.amber, overdueBills: colors.danger };

export function TodayScreen() {
  const t = useT();
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const today = useToday();
  const unread = useUnreadCount();
  const now = new Date();
  const hello = now.getHours() < 12 ? "Good morning, {name}" : now.getHours() < 17 ? "Good afternoon, {name}" : "Good evening, {name}";

  return (
    <SafeAreaView style={s.screen} edges={["top"]}>
      <OfflineBar />
      <ScrollView
        contentContainerStyle={s.content}
        refreshControl={
          <RefreshControl
            refreshing={today.isRefetching}
            onRefresh={() => {
              today.refetch();
              unread.refetch();
            }}
            colors={[colors.brand]}
          />
        }
      >
        <View style={s.header}>
          <View style={{ flex: 1 }}>
            <Text style={text.sub}>{shortDay(now)}</Text>
            <Text style={[text.title, { marginTop: 2 }]}>{t(hello, { name: (user?.name ?? "").split(" ")[0] ?? "" })}</Text>
          </View>
          <IconButton icon="search" label={t("Search")} onPress={() => router.push("/search")} />
          <IconButton icon="notifications-outline" label={t("Notifications")} badge={unread.data} onPress={() => router.push("/notifications")} />
        </View>
        <OutboxLine />
        {/* Data first: the copy saved on the phone stays on screen when a refresh fails. */}
        {today.data ? (
          <TodayBody data={today.data} />
        ) : today.isPending ? (
          <Loading />
        ) : (
          <ErrorView error={today.error} onRetry={() => today.refetch()} retryLabel={t("Try again")} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function TodayBody({ data }: { data: Today }) {
  const t = useT();
  const { summary } = data;
  return (
    <View style={{ gap: space.md }}>
      <View style={s.tiles}>
        <StatTile dark label={t("To collect")} value={formatBdtShort(summary.toCollect)} />
        <StatTile label={t("Cheques in hand")} value={formatBdtShort(summary.chequesInHand.amount)} />
        {summary.inAccounts !== null ? <StatTile label={t("In accounts")} value={formatBdtShort(summary.inAccounts)} /> : null}
      </View>
      <Text style={[text.label, { marginTop: space.xs }]}>
        {data.needsYou === 0 ? t("Nothing needs you today") : t("{n} things need you today", { n: data.needsYou })}
      </Text>
      {data.sections.map((section) => (
        <Card key={section.key} title={`${t(section.title)} · ${section.items.length}`} titleColor={TITLE_COLORS[section.key]}>
          {section.items.map((item, i) => (
            <ItemRow key={item.key} item={item} last={i === section.items.length - 1} />
          ))}
        </Card>
      ))}
    </View>
  );
}

function ItemRow({ item, last }: { item: TodayItem; last: boolean }) {
  const t = useT();
  const router = useRouter();
  const when =
    item.when?.label === "late"
      ? t("{n} days late", { n: item.when.days })
      : item.when?.label === "today"
        ? t("today")
        : item.when?.label === "soon"
          ? t("in {n} days", { n: item.when.days })
          : null;
  const sub = [item.detail, item.amount !== undefined ? formatBdt(item.amount) : "", when ?? ""].filter(Boolean).join(" · ");
  const open = () => openHref(router, item.href);
  return (
    <Row
      title={item.title}
      sub={sub}
      subColor={item.when?.label === "late" ? colors.danger : undefined}
      onPress={open}
      last={last}
      right={item.action ? <Button small kind="outline" label={t(item.action)} onPress={open} /> : null}
    />
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: space.lg, paddingBottom: 40, gap: space.md, flexGrow: 1 },
  header: { flexDirection: "row", alignItems: "center", gap: space.sm },
  tiles: { flexDirection: "row", gap: space.sm },
});
