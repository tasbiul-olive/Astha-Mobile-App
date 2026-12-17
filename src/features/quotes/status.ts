import type { DisplayStatus, QuoteFilter } from "@/api/types";
import type { Tone } from "@/ui/forms";

export const STATUS_LABEL: Record<DisplayStatus, string> = {
  DRAFT: "Draft",
  SUBMITTED: "Submitted",
  WON: "Won",
  LOST: "Lost",
  EXPIRED: "Expired",
};

export const STATUS_TONE: Record<DisplayStatus, Tone> = {
  DRAFT: "grey",
  SUBMITTED: "blue",
  WON: "green",
  LOST: "red",
  EXPIRED: "amber",
};

export const FILTERS: { key: QuoteFilter; label: string }[] = [
  { key: "ALL", label: "All" },
  { key: "DRAFT", label: "Draft" },
  { key: "SUBMITTED", label: "Submitted" },
  { key: "WAITING", label: "Waiting for approval" },
  { key: "WON", label: "Won" },
  { key: "LOST", label: "Lost" },
];

export const LOST_REASONS = [
  { key: "PRICE", label: "Price too high" },
  { key: "DELIVERY", label: "Delivery time" },
  { key: "QUALITY", label: "Quality or sample" },
  { key: "NO_REPLY", label: "No reply" },
  { key: "OTHER_SUPPLIER", label: "Gave it to their usual supplier" },
  { key: "OTHER", label: "Other" },
] as const;

/** "AE/Q/2026/0109" or "AE/Q/2026/0109 R1". */
export const refOf = (number: string, revision: number) => (revision > 0 ? `${number} R${revision}` : number);

/** "28 Sep 2026" from YYYY-MM-DD. */
export function dayLabel(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${d} ${months[(m ?? 1) - 1]} ${y}`;
}
