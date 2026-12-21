import { useMutation, useQuery } from "@tanstack/react-query";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { endpoints } from "@/api";
import { errorMessage } from "@/api/client";
import { qk, refreshCosts } from "@/api/query";
import { useT } from "@/i18n";
import { colors, space, text } from "@/theme";
import { Button } from "@/ui";
import { BottomBar, Chip, ChipRow, Field } from "@/ui/forms";
import { newRequestKey } from "../money/money-logic";
import { useDiscardGuard, useNewSupplier } from "./use-costs";

/** A quick new supplier: name, what they supply and phone. Other details are added on the website. */
export function SupplierFormScreen() {
  const t = useT();
  const router = useRouter();
  const { returnTo } = useLocalSearchParams<{ returnTo?: string }>();
  const [d, setD] = useState({ name: "", category: "", phone: "" });
  const [requestKey] = useState(newRequestKey);
  const set = (patch: Partial<typeof d>) => setD((x) => ({ ...x, ...patch }));
  // The website's category list comes with the Add a cost options; typing any other works too.
  const options = useQuery({ queryKey: qk.expenseOptions("for-categories"), queryFn: () => endpoints.expenseOptions({}) });
  const categories = options.data?.categories ?? [];
  const { allowLeave } = useDiscardGuard(!!(d.name || d.category || d.phone));

  const save = useMutation({
    mutationFn: () => endpoints.saveSupplier({ name: d.name.trim(), category: d.category.trim(), phone: d.phone.trim() }, requestKey),
    onSuccess: async (made) => {
      await refreshCosts();
      allowLeave();
      if (returnTo === "cost") {
        // Back in Add a cost with this supplier chosen.
        useNewSupplier.getState().hand(made);
        router.back();
      } else {
        router.replace({ pathname: "/suppliers/[id]", params: { id: made.id } });
      }
    },
    // A name that already exists: the server's message; the form stays open.
    onError: (e) => Alert.alert(t("Not saved"), errorMessage(e)),
  });

  const onSave = () => {
    if (!d.name.trim()) return Alert.alert(t("Check the form"), t("Supplier name is required."));
    save.mutate();
  };

  return (
    <View style={s.screen}>
      <Stack.Screen options={{ title: t("New supplier") }} />
      <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
        <Field label={t("Name")} value={d.name} onChange={(v) => set({ name: v })} />
        <Field label={t("What they supply")} value={d.category} onChange={(v) => set({ category: v })} placeholder={t("Choose below or type")} />
        <ChipRow>
          {categories.map((c) => (
            <Chip key={c} label={t(c)} on={d.category === c} onPress={() => set({ category: c })} />
          ))}
        </ChipRow>
        <Field label={t("Phone")} value={d.phone} onChange={(v) => set({ phone: v })} keyboard="phone-pad" placeholder={t("optional")} />
        <Text style={text.sub}>{t("Add the contact person, address and opening balance on the website.")}</Text>
      </ScrollView>
      <BottomBar>
        <View style={{ flex: 1 }}>
          <Button label={t("Save supplier")} busy={save.isPending} onPress={onSave} />
        </View>
      </BottomBar>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  body: { padding: space.lg, gap: space.md, paddingBottom: 40 },
});
