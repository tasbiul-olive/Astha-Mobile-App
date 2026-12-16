import { useQuery } from "@tanstack/react-query";
import { endpoints } from "@/api";
import { qk } from "@/api/query";
import type { Deadline, JobFilter } from "@/api/types";
import type { Tone } from "@/ui/forms";

export const useJobs = (status: JobFilter) => useQuery({ queryKey: qk.jobs(status), queryFn: () => endpoints.jobs(status) });
export const useJob = (id: string) => useQuery({ queryKey: qk.job(id), queryFn: () => endpoints.job(id), enabled: !!id });

/** "Due in 2 days" / "Due today" / "Late 3 days", with its colour. */
export function deadlineBadge(d: Deadline, t: (k: string, v?: Record<string, string | number>) => string): { label: string; tone: Tone } | null {
  if (!d) return null;
  if (d.label === "late") return { label: t("Late {n} days", { n: -d.days }), tone: "red" };
  if (d.label === "today") return { label: t("Due today"), tone: "amber" };
  return { label: t("Due in {n} days", { n: d.days }), tone: d.days <= 3 ? "amber" : "grey" };
}

/** 5,000 or 12.5 — quantities without trailing zeros, Indian grouping. */
export const qty = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: 3 });
