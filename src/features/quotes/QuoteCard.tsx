import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { QuoteListItem } from "@/api/types";
import { useT } from "@/i18n";
import { formatBdt } from "@/lib/money";
import { colors, radius, space, text } from "@/theme";
import { Badge } from "@/ui/forms";
import { STATUS_LABEL, STATUS_TONE, dayLabel, refOf } from "./status";

export function QuoteCard({ q, showClient }: { q: QuoteListItem; showClient?: boolean }) {
  const t = useT();
  const router = useRouter();
  return (
    <Pressable
      onPress={() => router.push({ pathname: "/quotations/[id]", params: { id: q.id } })}
      accessibilityRole="button"
      style={({ pressed }) => [s.card, pressed && { opacity: 0.7 }]}
    >
      <View style={s.top}>
        <Text style={[text.sub, { flex: 1 }]} numberOfLines={1}>
          {refOf(q.number, q.revision)} · {dayLabel(q.dateISO)}
        </Text>
        {q.waitingApproval ? <Badge label={t("Waiting for approval")} tone="amber" /> : <Badge label={t(STATUS_LABEL[q.displayStatus])} tone={STATUS_TONE[q.displayStatus]} />}
      </View>
      <View style={s.main}>
        <View style={{ flex: 1 }}>
          <Text style={[text.row, { fontSize: 15 }]}>{q.subject}</Text>
          {showClient ? <Text style={[text.sub, { marginTop: 2 }]}>{q.clientName}</Text> : null}
        </View>
        <Text style={s.amount}>{formatBdt(q.total)}</Text>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: radius.lg, padding: 14, gap: 6 },
  top: { flexDirection: "row", alignItems: "center", gap: space.sm },
  main: { flexDirection: "row", alignItems: "flex-start", gap: space.sm },
  amount: { fontSize: 15, fontWeight: "700", color: colors.ink, fontVariant: ["tabular-nums"] },
});
