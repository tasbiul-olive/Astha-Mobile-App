import Ionicons from "@expo/vector-icons/Ionicons";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { endpoints } from "@/api";
import { qk } from "@/api/query";
import type { Product } from "@/api/types";
import { useT } from "@/i18n";
import { formatBdt } from "@/lib/money";
import { colors, space, text } from "@/theme";
import { Button, Empty, ErrorView, Loading } from "@/ui";
import { Badge, Chip, ChipRow, Sheet } from "@/ui/forms";

/** "Add from catalog": tick products, then add them all. */
export function CatalogSheet({ visible, onAdd, onClose }: { visible: boolean; onAdd: (p: Product[]) => void; onClose: () => void }) {
  const t = useT();
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [picked, setPicked] = useState<Record<string, Product>>({});
  const list = useQuery({ queryKey: qk.products(""), queryFn: () => endpoints.products(), enabled: visible });
  const term = q.trim().toLowerCase();
  const products = (list.data?.products ?? []).filter((p) => (!category || p.category === category) && (!term || p.name.toLowerCase().includes(term)));
  const count = Object.keys(picked).length;

  const close = () => {
    setPicked({});
    onClose();
  };

  return (
    <Sheet
      visible={visible}
      title={t("Add from catalog")}
      onClose={close}
      tall
      footer={
        <View style={{ flex: 1 }}>
          <Button
            label={count ? t("Add {n} items", { n: count }) : t("Tick items to add")}
            disabled={!count}
            onPress={() => {
              onAdd(Object.values(picked));
              close();
            }}
          />
        </View>
      }
    >
      <TextInput
        value={q}
        onChangeText={setQ}
        placeholder={t("Search products")}
        placeholderTextColor={colors.muted}
        style={{ height: 44, borderRadius: 12, backgroundColor: colors.canvas, paddingHorizontal: 12, fontSize: 16, color: colors.ink }}
        accessibilityLabel={t("Search products")}
      />
      {list.data?.categories.length ? (
        <ChipRow>
          <Chip label={t("All")} on={!category} onPress={() => setCategory(null)} />
          {list.data.categories.map((c) => (
            <Chip key={c} label={c} on={category === c} onPress={() => setCategory(c)} />
          ))}
        </ChipRow>
      ) : null}
      {list.isPending ? (
        <Loading />
      ) : list.isError ? (
        <ErrorView error={list.error} onRetry={() => list.refetch()} retryLabel={t("Try again")} />
      ) : !products.length ? (
        <Empty message={t("No products found. Add them on the website under Products.")} />
      ) : (
        <View>
          {products.map((p) => {
            const on = !!picked[p.id];
            return (
              <Pressable
                key={p.id}
                onPress={() => setPicked((x) => (on ? Object.fromEntries(Object.entries(x).filter(([k]) => k !== p.id)) : { ...x, [p.id]: p }))}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                style={{ flexDirection: "row", alignItems: "center", gap: space.md, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.lineSoft }}
              >
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={[text.row, { fontSize: 15 }]}>{p.name}</Text>
                  {p.specification ? (
                    <Text style={text.sub} numberOfLines={1}>
                      {p.specification}
                    </Text>
                  ) : null}
                  <View style={{ flexDirection: "row", gap: 6 }}>
                    {p.rate !== null ? <Badge label={`${formatBdt(p.rate, 2)} / ${p.unit}`} /> : null}
                    {p.winRate !== null ? <Badge tone={p.winRate >= 40 ? "green" : "amber"} label={t("{n}% won", { n: p.winRate })} /> : null}
                  </View>
                </View>
                <Ionicons name={on ? "checkmark-circle" : "add-circle-outline"} size={30} color={colors.brand} />
              </Pressable>
            );
          })}
        </View>
      )}
    </Sheet>
  );
}
