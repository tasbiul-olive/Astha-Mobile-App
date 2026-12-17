import Ionicons from "@expo/vector-icons/Ionicons";
import { Children, type ComponentProps, type ReactNode } from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type KeyboardTypeOptions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, radius, space, text, touch } from "@/theme";

type IconName = ComponentProps<typeof Ionicons>["name"];

/** Filter chip; `on` is the chosen one. */
export function Chip({ label, on, onPress, tone }: { label: string; on?: boolean; onPress: () => void; tone?: string }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: !!on }} style={[s.chip, on && s.chipOn]}>
      <Text style={[s.chipText, { color: on ? colors.white : (tone ?? colors.ink) }]}>{label}</Text>
    </Pressable>
  );
}

/** A row of chips that scrolls sideways. */
export function ChipRow({ children }: { children: ReactNode }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }} style={{ flexGrow: 0 }}>
      {children}
    </ScrollView>
  );
}

export type Tone = "green" | "amber" | "red" | "grey" | "blue";
const TONES: Record<Tone, [string, string]> = {
  green: [colors.brandTint, colors.brand],
  amber: [colors.amberTint, colors.amber],
  red: [colors.dangerTint, colors.danger],
  grey: [colors.lineSoft, colors.muted],
  blue: ["#e8f0fb", "#1f4f8f"],
};

export function Badge({ label, tone = "grey" }: { label: string; tone?: Tone }) {
  const [bg, fg] = TONES[tone];
  return (
    <View style={[s.badge, { backgroundColor: bg }]}>
      <Text style={[s.badgeText, { color: fg }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

/** Labelled text box. Numbers use the number keyboard. */
export function Field({
  label,
  value,
  onChange,
  placeholder,
  keyboard,
  multiline,
  hint,
  money,
  editable = true,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  keyboard?: KeyboardTypeOptions;
  multiline?: boolean;
  hint?: string;
  money?: boolean;
  editable?: boolean;
}) {
  return (
    <View style={{ gap: 4 }}>
      <Text style={text.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        keyboardType={keyboard}
        multiline={multiline}
        editable={editable}
        accessibilityLabel={label}
        style={[s.input, multiline && s.multiline, money && s.money, !editable && { backgroundColor: colors.canvas }]}
      />
      {hint ? <Text style={text.sub}>{hint}</Text> : null}
    </View>
  );
}

/** Two or three fields side by side, sharing the width. */
export function FieldRow({ children }: { children: ReactNode }) {
  return (
    <View style={{ flexDirection: "row", gap: space.sm }}>
      {Children.map(children, (child) => (child ? <View style={{ flex: 1 }}>{child}</View> : null))}
    </View>
  );
}

/** A tappable box that shows the chosen value and opens a picker. */
export function PickerField({ label, value, sub, onPress, placeholder }: { label: string; value?: string; sub?: string; onPress: () => void; placeholder?: string }) {
  return (
    <View style={{ gap: 4 }}>
      <Text style={text.label}>{label}</Text>
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${label}: ${value ?? placeholder ?? ""}`} style={[s.input, s.picker]}>
        <View style={{ flex: 1 }}>
          <Text style={[text.row, { fontSize: 15, color: value ? colors.ink : colors.muted }]}>{value || placeholder}</Text>
          {sub ? <Text style={text.sub}>{sub}</Text> : null}
        </View>
        <Ionicons name="chevron-down" size={18} color={colors.muted} />
      </Pressable>
    </View>
  );
}

/** Bottom sheet over the screen, with a title and a close button. */
export function Sheet({ visible, title, onClose, children, footer, tall }: { visible: boolean; title: string; onClose: () => void; children: ReactNode; footer?: ReactNode; tall?: boolean }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <Pressable style={s.backdrop} onPress={onClose} accessibilityLabel="Close" />
        <View style={[s.sheet, tall && { height: "88%" }, { paddingBottom: footer ? 0 : insets.bottom + space.md }]}>
          <View style={s.grip} />
          <View style={s.sheetHead}>
            <Text style={[text.heading, { flex: 1 }]}>{title}</Text>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" hitSlop={10} style={s.close}>
              <Ionicons name="close" size={24} color={colors.ink} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={s.sheetBody} keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
          {footer ? <BottomBar>{footer}</BottomBar> : null}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/** Fixed bar at the bottom of a form, for its main buttons. */
export function BottomBar({ children, top }: { children: ReactNode; top?: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.bar, { paddingBottom: Math.max(insets.bottom, space.md) }]}>
      {top}
      <View style={{ flexDirection: "row", gap: space.sm }}>{children}</View>
    </View>
  );
}

/** Round + button, or a labelled one, floating above the list. */
export function Fab({ onPress, label, icon = "add" }: { onPress: () => void; label?: string; icon?: IconName }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label ?? "Create new"} style={({ pressed }) => [s.fab, label ? s.fabWide : null, pressed && { opacity: 0.85 }]}>
      <Ionicons name={icon} size={24} color={colors.white} />
      {label ? <Text style={s.fabText}>{label}</Text> : null}
    </Pressable>
  );
}

/** Small uppercase heading inside a scroll view. */
export function SectionLabel({ children }: { children: string }) {
  return <Text style={[text.label, { textTransform: "uppercase", letterSpacing: 0.4, marginTop: space.xs }]}>{children}</Text>;
}

/** Two-column total line: label left, amount right. */
export function TotalLine({ label, value, strong, color }: { label: string; value: string; strong?: boolean; color?: string }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 3 }}>
      <Text style={[text.body, { fontSize: strong ? 16 : 14, fontWeight: strong ? "700" : "400", color: color ?? colors.ink }]}>{label}</Text>
      <Text style={[text.body, { fontSize: strong ? 17 : 14, fontWeight: strong ? "700" : "500", color: color ?? colors.ink, fontVariant: ["tabular-nums"] }]}>{value}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  chip: { height: 34, paddingHorizontal: 12, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.white, justifyContent: "center" },
  chipOn: { backgroundColor: colors.brand, borderColor: colors.brand },
  chipText: { fontSize: 13, fontWeight: "600" },
  badge: { height: 22, paddingHorizontal: 8, borderRadius: 11, justifyContent: "center", alignSelf: "flex-start" },
  badgeText: { fontSize: 11, fontWeight: "700" },
  input: { minHeight: 48, borderWidth: 1, borderColor: colors.field, borderRadius: 12, backgroundColor: colors.white, paddingHorizontal: space.md, fontSize: 15, color: colors.ink },
  multiline: { minHeight: 88, paddingTop: 12, textAlignVertical: "top" },
  money: { fontSize: 17, fontWeight: "600" },
  picker: { flexDirection: "row", alignItems: "center", gap: space.sm, paddingVertical: 8 },
  backdrop: { flex: 1, backgroundColor: "rgba(15,30,20,0.45)" },
  sheet: { backgroundColor: colors.white, borderTopLeftRadius: 22, borderTopRightRadius: 22, maxHeight: "92%" },
  grip: { width: 40, height: 5, borderRadius: 3, backgroundColor: colors.field, alignSelf: "center", marginTop: 8 },
  sheetHead: { flexDirection: "row", alignItems: "center", paddingLeft: 20, paddingRight: 8, paddingVertical: 6 },
  close: { width: touch, height: touch, alignItems: "center", justifyContent: "center" },
  sheetBody: { paddingHorizontal: 20, paddingBottom: space.lg, gap: space.md },
  bar: { backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.line, paddingHorizontal: space.lg, paddingTop: space.md, gap: space.sm },
  fab: { position: "absolute", right: space.lg, bottom: space.lg, width: 56, height: 56, borderRadius: 28, backgroundColor: colors.brand, alignItems: "center", justifyContent: "center", elevation: 4, shadowColor: colors.brand, shadowOpacity: 0.35, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } },
  fabWide: { width: "auto", paddingHorizontal: 18, flexDirection: "row", gap: 8, borderRadius: 26, height: 52 },
  fabText: { color: colors.white, fontSize: 15, fontWeight: "600" },
});
