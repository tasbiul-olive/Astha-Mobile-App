import Ionicons from "@expo/vector-icons/Ionicons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Stack, useRouter } from "expo-router";
import type { ComponentProps } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { endpoints } from "@/api";
import { qk } from "@/api/query";
import type { Notice } from "@/api/types";
import { useT } from "@/i18n";
import { timeAgo } from "@/lib/dates";
import { openHref } from "@/lib/open-href";
import { colors, space, text } from "@/theme";
import { Empty, ErrorView, Loading } from "@/ui";

const ICONS: Record<string, ComponentProps<typeof Ionicons>["name"]> = {
  won: "checkmark",
  payment: "wallet-outline",
  cheque: "warning-outline",
  delivery: "car-outline",
  approval: "document-text-outline",
  followup: "calendar-outline",
  overdue: "receipt-outline",
};

export function NotificationsScreen() {
  const t = useT();
  const router = useRouter();
  const client = useQueryClient();
  const notices = useQuery({ queryKey: qk.notifications, queryFn: () => endpoints.notifications() });
  const markRead = useMutation({
    mutationFn: (ids?: string[]) => endpoints.markRead(ids),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: qk.notifications });
      client.invalidateQueries({ queryKey: qk.me });
    },
  });

  const open = (n: Notice) => {
    if (!n.read) markRead.mutate([n.id]);
    if (n.href) openHref(router, n.href);
  };

  return (
    <View style={s.screen}>
      <Stack.Screen
        options={{
          title: t("Notifications"),
          headerRight: () => (
            <Pressable onPress={() => markRead.mutate(undefined)} accessibilityRole="button" hitSlop={8}>
              <Text style={s.markAll}>{t("Mark all read")}</Text>
            </Pressable>
          ),
        }}
      />
      {notices.isPending ? (
        <Loading />
      ) : notices.isError ? (
        <ErrorView error={notices.error} onRetry={() => notices.refetch()} retryLabel={t("Try again")} />
      ) : notices.data.items.length === 0 ? (
        <Empty message={t("No notifications yet")} />
      ) : (
        <FlatList
          data={notices.data.items}
          keyExtractor={(n) => n.id}
          refreshControl={<RefreshControl refreshing={notices.isRefetching} onRefresh={() => void notices.refetch()} colors={[colors.brand]} />}
          renderItem={({ item: n }) => (
            <Pressable onPress={() => open(n)} accessibilityRole="button" style={({ pressed }) => [s.item, !n.read && s.unread, pressed && { opacity: 0.7 }]}>
              <View style={[s.icon, n.kind === "cheque" && { backgroundColor: colors.dangerTint }]}>
                <Ionicons name={ICONS[n.kind] ?? "notifications-outline"} size={18} color={n.kind === "cheque" ? colors.danger : colors.brand} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[text.row, n.read && { fontWeight: "500" }]}>{n.title}</Text>
                {n.body ? <Text style={[text.sub, { marginTop: 2 }]}>{n.body}</Text> : null}
                <Text style={[text.sub, { marginTop: 4, fontSize: 11 }]}>{timeAgo(n.createdAt)}</Text>
              </View>
              {!n.read ? <View style={s.dot} accessibilityLabel="Unread" /> : null}
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  markAll: { color: colors.brand, fontSize: 14, fontWeight: "600" },
  item: { flexDirection: "row", gap: space.md, padding: 14, borderBottomWidth: 1, borderBottomColor: colors.lineSoft, alignItems: "flex-start" },
  unread: { backgroundColor: colors.unreadTint },
  icon: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.brandTint, alignItems: "center", justifyContent: "center" },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.brand, marginTop: 6 },
});
