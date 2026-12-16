import { useMemo, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import type { ClientOption } from "@/api/types";
import { useT } from "@/i18n";
import { colors, text } from "@/theme";
import { Sheet } from "@/ui/forms";

export function ClientPickerSheet({ clients, visible, onPick, onClose }: { clients: ClientOption[]; visible: boolean; onPick: (c: ClientOption) => void; onClose: () => void }) {
  const t = useT();
  const [q, setQ] = useState("");
  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    return (term ? clients.filter((c) => c.name.toLowerCase().includes(term) || c.phone.replace(/\D/g, "").includes(term.replace(/\D/g, "") || "~")) : clients).slice(0, 80);
  }, [clients, q]);
  return (
    <Sheet visible={visible} title={t("Choose a client")} onClose={onClose} tall>
      <TextInput
        value={q}
        onChangeText={setQ}
        placeholder={t("Name or phone")}
        placeholderTextColor={colors.muted}
        autoFocus
        style={{ height: 44, borderRadius: 12, backgroundColor: colors.canvas, paddingHorizontal: 12, fontSize: 16, color: colors.ink }}
        accessibilityLabel={t("Name or phone")}
      />
      <View>
        {shown.map((c) => (
          <Pressable
            key={c.id}
            onPress={() => {
              onPick(c);
              onClose();
            }}
            accessibilityRole="button"
            style={{ paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.lineSoft }}
          >
            <Text style={[text.row, { fontSize: 15 }]}>{c.name}</Text>
            {c.phone || c.address ? <Text style={text.sub}>{[c.phone, c.address].filter(Boolean).join(" · ")}</Text> : null}
          </Pressable>
        ))}
      </View>
      <Text style={text.sub}>{t("New clients are added on the website for now.")}</Text>
    </Sheet>
  );
}
