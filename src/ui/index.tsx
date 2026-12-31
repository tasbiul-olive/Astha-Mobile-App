import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps, ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { errorMessage } from "@/api/client";
import { queryClient } from "@/api/query";
import { useT } from "@/i18n";
import { shortTime } from "@/lib/dates";
import { useOnline } from "@/offline/online";
import { colors, radius, space, text, touch } from "@/theme";

type IconName = ComponentProps<typeof Ionicons>["name"];

/** White card with a thin border; optional coloured title. */
export function Card({ title, titleColor, children, style }: { title?: string; titleColor?: string; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[s.card, style]}>
      {title ? <Text style={[text.section, s.cardTitle, titleColor ? { color: titleColor } : null]}>{title}</Text> : null}
      {children}
    </View>
  );
}

/** A row inside a card: title, sub line, something on the right. */
export function Row({ title, sub, subColor, right, onPress, last }: { title: string; sub?: string; subColor?: string; right?: ReactNode; onPress?: () => void; last?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={({ pressed }) => [s.row, !last && s.rowLine, pressed && s.pressed]} accessibilityRole={onPress ? "button" : undefined}>
      <View style={s.rowText}>
        <Text style={text.row}>{title}</Text>
        {sub ? <Text style={[text.sub, s.rowSub, subColor ? { color: subColor } : null]}>{sub}</Text> : null}
      </View>
      {right}
    </Pressable>
  );
}

/** Small number tile: To collect, Cheques in hand… */
export function StatTile({ label, value, dark }: { label: string; value: string; dark?: boolean }) {
  return (
    <View style={[s.tile, dark && s.tileDark]}>
      <Text numberOfLines={1} style={[s.tileLabel, dark && { color: "rgba(255,255,255,0.85)" }]}>{label}</Text>
      <Text numberOfLines={1} adjustsFontSizeToFit style={[s.tileValue, dark && { color: colors.white }]}>{value}</Text>
    </View>
  );
}

type ButtonKind = "solid" | "outline" | "ghost" | "danger";

/** Full-width button (big) or pill button (small). */
export function Button({ label, onPress, kind = "solid", small, busy, disabled, icon }: { label: string; onPress?: () => void; kind?: ButtonKind; small?: boolean; busy?: boolean; disabled?: boolean; icon?: IconName }) {
  const k = kinds[kind];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || busy}
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || busy, busy }}
      style={({ pressed }) => [small ? s.pill : s.big, k.box, (disabled || busy) && { opacity: 0.6 }, pressed && s.pressed]}
    >
      {busy ? (
        <ActivityIndicator color={k.fg} />
      ) : (
        <>
          {icon ? <Ionicons name={icon} size={small ? 16 : 20} color={k.fg} /> : null}
          <Text style={[small ? s.pillText : s.bigText, { color: k.fg }]}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

const kinds: Record<ButtonKind, { box: ViewStyle; fg: string }> = {
  solid: { box: { backgroundColor: colors.brand, borderColor: colors.brand }, fg: colors.white },
  outline: { box: { backgroundColor: colors.white, borderColor: colors.brand }, fg: colors.brand },
  ghost: { box: { backgroundColor: colors.white, borderColor: colors.line }, fg: colors.ink },
  danger: { box: { backgroundColor: colors.white, borderColor: "#e8b4ae" }, fg: colors.danger },
};

/** Round 44 pt icon button with a border, and an optional red count. */
export function IconButton({ icon, label, onPress, badge }: { icon: IconName; label: string; onPress: () => void; badge?: number }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={badge ? `${label}, ${badge}` : label} style={({ pressed }) => [s.iconBtn, pressed && s.pressed]}>
      <Ionicons name={icon} size={22} color={colors.ink} />
      {badge ? (
        <View style={s.badge}>
          <Text style={s.badgeText}>{badge > 99 ? "99+" : badge}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

export function Loading() {
  const t = useT();
  const online = useOnline((x) => x.online);
  // Offline, a read waits for the network; say why instead of spinning.
  if (!online) return <Empty message={t("This hasn't been loaded on this phone yet. Connect to the internet to see it.")} />;
  return (
    <View style={s.center}>
      <ActivityIndicator size="large" color={colors.brand} />
    </View>
  );
}

/** "Offline: showing what was loaded at …", at the top of a screen while there is no network. */
export function OfflineBar() {
  const t = useT();
  const online = useOnline((x) => x.online);
  if (online) return null;
  const last = Math.max(0, ...queryClient.getQueryCache().getAll().map((q) => q.state.dataUpdatedAt));
  return (
    <View style={s.offline} accessibilityRole="alert" accessibilityLiveRegion="polite">
      <Ionicons name="cloud-offline-outline" size={15} color={colors.muted} />
      <Text style={[text.sub, { flex: 1 }]}>{last ? t("Offline: showing what was loaded at {time}", { time: shortTime(last) }) : t("Offline")}</Text>
    </View>
  );
}

export function Empty({ message }: { message: string }) {
  return (
    <View style={s.center}>
      <Text style={[text.body, { color: colors.muted, textAlign: "center" }]}>{message}</Text>
    </View>
  );
}

export function ErrorView({ error, onRetry, retryLabel }: { error: unknown; onRetry: () => void; retryLabel: string }) {
  return (
    <View style={s.center}>
      <Text style={[text.body, { color: colors.muted, textAlign: "center", marginBottom: space.md }]}>{errorMessage(error)}</Text>
      <Button label={retryLabel} kind="outline" small onPress={onRetry} />
    </View>
  );
}

const s = StyleSheet.create({
  offline: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: space.lg, paddingVertical: 6, backgroundColor: colors.canvas, borderBottomWidth: 1, borderBottomColor: colors.line },
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: radius.lg, overflow: "hidden" },
  cardTitle: { paddingHorizontal: 14, paddingTop: 12, paddingBottom: 2 },
  row: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 14, paddingVertical: 10, minHeight: touch },
  rowLine: { borderBottomWidth: 1, borderBottomColor: colors.lineSoft },
  rowText: { flex: 1, minWidth: 0 },
  rowSub: { marginTop: 2 },
  pressed: { opacity: 0.7 },
  tile: { flex: 1, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 10 },
  tileDark: { backgroundColor: colors.brand, borderColor: colors.brand },
  tileLabel: { fontSize: 11, color: colors.muted },
  tileValue: { marginTop: 4, fontSize: 17, fontWeight: "700", color: colors.ink, fontVariant: ["tabular-nums"] },
  big: { height: 52, borderRadius: radius.md, borderWidth: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  bigText: { fontSize: 16, fontWeight: "600" },
  pill: { minHeight: 36, borderRadius: radius.pill, borderWidth: 1, paddingHorizontal: 14, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  pillText: { fontSize: 13, fontWeight: "600" },
  iconBtn: { width: touch, height: touch, borderRadius: touch / 2, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, alignItems: "center", justifyContent: "center" },
  badge: { position: "absolute", top: 2, right: 2, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: colors.danger, alignItems: "center", justifyContent: "center", paddingHorizontal: 4 },
  badgeText: { color: colors.white, fontSize: 11, fontWeight: "700" },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: space.xl },
});
