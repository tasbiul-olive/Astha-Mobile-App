import { Stack, useRouter } from "expo-router";
import { Alert, FlatList, StyleSheet, Text, View } from "react-native";
import { useAuth } from "@/auth/store";
import { useT } from "@/i18n";
import { shortTime } from "@/lib/dates";
import { formatBdt } from "@/lib/money";
import { useOnline } from "@/offline/online";
import { useOutbox } from "@/offline/outbox";
import { itemsOf, type OutboxItem } from "@/offline/outbox-logic";
import { wakeOutbox } from "@/offline/sender";
import { colors, radius, space, text } from "@/theme";
import { Button, Empty, OfflineBar } from "@/ui";
import { Badge } from "@/ui/forms";
import { KIND_LABEL, STATE_BADGE, openRoute } from "./outbox-view";

/** Waiting to send: what was saved on this phone with no network, and what happened to it. */
export function OutboxScreen() {
  const t = useT();
  const router = useRouter();
  const userId = useAuth((s) => s.user?.id);
  const all = useOutbox((s) => s.items);
  const remove = useOutbox((s) => s.remove);
  const online = useOnline((s) => s.online);
  const items = itemsOf(all, userId);

  const askDelete = (i: OutboxItem) =>
    Alert.alert(t("Delete this?"), t("It was never sent, so it is lost for good."), [
      { text: t("Keep it"), style: "cancel" },
      { text: t("Delete"), style: "destructive", onPress: () => remove(i.id) },
    ]);

  return (
    <View style={s.screen}>
      <Stack.Screen options={{ title: t("Waiting to send") }} />
      <OfflineBar />
      {items.length === 0 ? (
        <Empty message={t("Nothing waiting to send")} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(i) => i.id}
          contentContainerStyle={s.list}
          ListHeaderComponent={
            online ? (
              <View style={{ alignItems: "flex-start" }}>
                <Button small kind="outline" icon="cloud-upload-outline" label={t("Send now")} onPress={wakeOutbox} />
              </View>
            ) : undefined
          }
          renderItem={({ item: i }) => {
            const badge = STATE_BADGE[i.state];
            return (
              <View style={s.item}>
                <View style={s.top}>
                  <View style={{ flex: 1 }}>
                    <Text style={text.row}>{t(KIND_LABEL[i.kind])}</Text>
                    <Text style={text.sub} numberOfLines={2}>
                      {i.label}
                    </Text>
                  </View>
                  <View style={{ alignItems: "flex-end", gap: 4 }}>
                    <Text style={[text.row, { fontVariant: ["tabular-nums"] }]}>{formatBdt(i.amount)}</Text>
                    <Badge label={t(badge.label)} tone={badge.tone} />
                  </View>
                </View>
                <Text style={text.sub}>{t("Saved {time}", { time: shortTime(i.savedAt) })}</Text>
                {i.error ? <Text style={[text.sub, { color: colors.danger }]}>{i.error}</Text> : null}
                {i.state === "failed" ? (
                  <View style={s.actions}>
                    <Button small label={t("Fix and send")} onPress={() => router.push(openRoute(i) as never)} />
                    <Button small kind="ghost" label={t("Delete")} onPress={() => askDelete(i)} />
                  </View>
                ) : i.state === "waiting" ? (
                  <View style={s.actions}>
                    <Button small kind="ghost" label={t("Delete")} onPress={() => askDelete(i)} />
                  </View>
                ) : null}
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  list: { padding: space.lg, gap: space.md },
  item: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: radius.lg, padding: 14, gap: 6 },
  top: { flexDirection: "row", gap: space.md },
  actions: { flexDirection: "row", gap: space.sm, marginTop: 4 },
});
