import { useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { JobFilter, JobListItem } from "@/api/types";
import { useT } from "@/i18n";
import { formatBdt } from "@/lib/money";
import { colors, radius, space, text } from "@/theme";
import { Empty, ErrorView, IconButton, Loading, OfflineBar } from "@/ui";
import { Badge, Chip, ChipRow } from "@/ui/forms";
import { deadlineBadge, useJobs } from "./use-jobs";

const FILTERS: { key: JobFilter; label: string }[] = [
  { key: "RUNNING", label: "Running" },
  { key: "DELIVERED", label: "Delivered" },
  { key: "BILLED", label: "Billed" },
  { key: "CLOSED", label: "Closed" },
  { key: "ALL", label: "All" },
];

export function JobsScreen() {
  const t = useT();
  const router = useRouter();
  const [status, setStatus] = useState<JobFilter>("RUNNING");
  const jobs = useJobs(status);
  const counts = jobs.data?.counts;
  const dueSoon = jobs.data?.items.filter((j) => j.deadline && j.deadline.days <= 7).length ?? 0;

  return (
    <SafeAreaView style={s.screen} edges={["top"]}>
      <OfflineBar />
      <View style={s.header}>
        <View style={{ flex: 1 }}>
          <Text style={[text.title, { fontSize: 24 }]}>{t("Jobs")}</Text>
          {counts ? <Text style={text.sub}>{t("{n} running · {d} due this week", { n: counts.RUNNING, d: status === "RUNNING" ? dueSoon : "–" })}</Text> : null}
        </View>
        <IconButton icon="search" label={t("Search")} onPress={() => router.push("/search")} />
      </View>
      <View style={{ paddingHorizontal: space.lg, paddingBottom: space.sm }}>
        <ChipRow>
          {FILTERS.map((f) => (
            <Chip key={f.key} label={counts && f.key !== "ALL" ? `${t(f.label)} ${counts[f.key]}` : t(f.label)} on={status === f.key} onPress={() => setStatus(f.key)} />
          ))}
        </ChipRow>
      </View>
      {jobs.isPending ? (
        <Loading />
      ) : jobs.isError ? (
        <ErrorView error={jobs.error} onRetry={() => jobs.refetch()} retryLabel={t("Try again")} />
      ) : !jobs.data.items.length ? (
        <Empty message={t("No jobs here")} />
      ) : (
        <FlatList
          data={jobs.data.items}
          keyExtractor={(j) => j.id}
          contentContainerStyle={s.list}
          refreshControl={<RefreshControl refreshing={jobs.isRefetching} onRefresh={() => jobs.refetch()} colors={[colors.brand]} />}
          renderItem={({ item }) => <JobCard j={item} />}
        />
      )}
    </SafeAreaView>
  );
}

function JobCard({ j }: { j: JobListItem }) {
  const t = useT();
  const router = useRouter();
  const due = deadlineBadge(j.deadline, t);
  return (
    <Pressable onPress={() => router.push({ pathname: "/jobs/[id]", params: { id: j.id } })} accessibilityRole="button" style={({ pressed }) => [s.card, pressed && { opacity: 0.7 }]}>
      <View style={s.top}>
        <Text style={[text.sub, { flex: 1 }]} numberOfLines={1}>
          {j.number}
          {j.woNumber ? ` · PO ${j.woNumber}` : ""}
        </Text>
        {due ? <Badge label={due.label} tone={due.tone} /> : null}
      </View>
      <Text style={[text.row, { fontSize: 15, marginTop: 4 }]}>{j.title}</Text>
      <Text style={[text.sub, { marginTop: 2 }]}>
        {j.clientName} · {formatBdt(j.value)}
      </Text>
      <View style={s.progress}>
        <View style={{ flex: 1, flexDirection: "row", gap: 3 }}>
          {Array.from({ length: Math.max(1, j.steps.total) }, (_, i) => (
            <View key={i} style={[s.seg, i < j.steps.done && { backgroundColor: colors.brand }]} />
          ))}
        </View>
        <Text style={text.label}>
          {j.steps.done}/{j.steps.total} {j.steps.current ? t(j.steps.current) : t("All done")}
        </Text>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  header: { flexDirection: "row", alignItems: "center", gap: space.sm, paddingHorizontal: space.lg, paddingTop: space.lg, paddingBottom: space.sm },
  list: { padding: space.lg, gap: space.sm, paddingBottom: 40 },
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: radius.lg, padding: 14 },
  top: { flexDirection: "row", alignItems: "center", gap: space.sm },
  progress: { flexDirection: "row", alignItems: "center", gap: space.sm, marginTop: 10 },
  seg: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.line },
});
