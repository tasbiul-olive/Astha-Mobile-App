import { useQuery } from "@tanstack/react-query";
import { Stack, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { endpoints } from "@/api";
import { qk } from "@/api/query";
import { useT } from "@/i18n";
import { formatBdt } from "@/lib/money";
import { openHref } from "@/lib/open-href";
import { colors, radius, space, text } from "@/theme";
import { Card, Empty, ErrorView, Loading, Row } from "@/ui";

/** Waits until typing stops for `ms`. */
function useDebounced<T>(value: T, ms: number) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setV(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return v;
}

export function SearchScreen() {
  const t = useT();
  const router = useRouter();
  const [input, setInput] = useState("");
  const q = useDebounced(input.trim(), 300);
  const result = useQuery({ queryKey: qk.search(q), queryFn: () => endpoints.search(q), enabled: q.length >= 2 });

  let body;
  if (q.length < 2) body = <Empty message={t("Type at least 2 letters or numbers.")} />;
  else if (result.isPending) body = <Loading />;
  else if (result.isError) body = <ErrorView error={result.error} onRetry={() => result.refetch()} retryLabel={t("Try again")} />;
  else if (result.data.groups.length === 0) body = <Empty message={t("Nothing found")} />;
  else
    body = (
      <ScrollView contentContainerStyle={s.list} keyboardShouldPersistTaps="handled">
        {result.data.groups.map((g) => (
          <Card key={g.title} title={`${t(g.title)} · ${g.hits.length}`}>
            {g.hits.map((h, i) => (
              <Row
                key={`${h.type}-${h.id}`}
                title={h.title}
                sub={h.detail}
                last={i === g.hits.length - 1}
                onPress={() => openHref(router, h.href)}
                right={h.amount !== undefined ? <Text style={text.row}>{formatBdt(h.amount)}</Text> : null}
              />
            ))}
          </Card>
        ))}
      </ScrollView>
    );

  return (
    <View style={s.screen}>
      <Stack.Screen options={{ title: t("Search") }} />
      <View style={s.bar}>
        <TextInput
          value={input}
          onChangeText={setInput}
          autoFocus
          placeholder={t("Search everything")}
          placeholderTextColor={colors.muted}
          returnKeyType="search"
          autoCorrect={false}
          style={s.input}
          accessibilityLabel={t("Search everything")}
        />
      </View>
      {body}
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  bar: { padding: space.md, backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.line },
  input: { height: 44, borderRadius: radius.md, backgroundColor: colors.canvas, paddingHorizontal: space.md, fontSize: 16, color: colors.ink },
  list: { padding: space.lg, gap: space.md },
});
