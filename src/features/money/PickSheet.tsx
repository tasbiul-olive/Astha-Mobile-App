import { useMemo, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { useT } from "@/i18n";
import { colors, text } from "@/theme";
import { Sheet } from "@/ui/forms";

export type PickOption = { id: string; title: string; sub?: string };

/** A sheet with a search box and a list to choose one from. */
export function PickSheet({ title, options, visible, onPick, onClose, search = true }: { title: string; options: PickOption[]; visible: boolean; onPick: (id: string) => void; onClose: () => void; search?: boolean }) {
  const t = useT();
  const [q, setQ] = useState("");
  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    return (term ? options.filter((o) => `${o.title} ${o.sub ?? ""}`.toLowerCase().includes(term)) : options).slice(0, 100);
  }, [options, q]);
  return (
    <Sheet visible={visible} title={title} onClose={onClose} tall={search}>
      {search ? (
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder={t("Search")}
          placeholderTextColor={colors.muted}
          style={{ height: 44, borderRadius: 12, backgroundColor: colors.canvas, paddingHorizontal: 12, fontSize: 16, color: colors.ink }}
          accessibilityLabel={t("Search")}
        />
      ) : null}
      <View>
        {shown.map((o) => (
          <Pressable
            key={o.id || "none"}
            onPress={() => {
              onPick(o.id);
              onClose();
            }}
            accessibilityRole="button"
            style={{ paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.lineSoft }}
          >
            <Text style={[text.row, { fontSize: 15 }]}>{o.title}</Text>
            {o.sub ? <Text style={text.sub}>{o.sub}</Text> : null}
          </Pressable>
        ))}
        {!shown.length ? <Text style={[text.sub, { paddingVertical: 12 }]}>{t("Nothing found")}</Text> : null}
      </View>
    </Sheet>
  );
}
