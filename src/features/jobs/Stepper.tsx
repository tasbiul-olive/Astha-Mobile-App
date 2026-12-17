import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { colors, touch } from "@/theme";

/** − [quantity] + for challan and bill lines. */
export function Stepper({ value, onChange, label, step = 1 }: { value: string; onChange: (v: string) => void; label: string; step?: number }) {
  const n = Number(value.replace(/,/g, "")) || 0;
  return (
    <View style={s.row}>
      <Pressable onPress={() => onChange(String(Math.max(0, n - step)))} accessibilityRole="button" accessibilityLabel={`${label} −`} style={s.btn}>
        <Text style={s.sign}>−</Text>
      </Pressable>
      <TextInput value={value} onChangeText={onChange} keyboardType="decimal-pad" accessibilityLabel={label} style={s.input} selectTextOnFocus />
      <Pressable onPress={() => onChange(String(n + step))} accessibilityRole="button" accessibilityLabel={`${label} +`} style={s.btn}>
        <Text style={s.sign}>+</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  btn: { width: touch, height: touch, borderRadius: touch / 2, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.white, alignItems: "center", justifyContent: "center" },
  sign: { fontSize: 22, color: colors.ink },
  input: { width: 96, height: touch, borderWidth: 1, borderColor: colors.field, borderRadius: 12, textAlign: "center", fontSize: 18, fontWeight: "700", color: colors.ink, backgroundColor: colors.white },
});
