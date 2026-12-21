// Pure helpers for the Reports screen, kept free of React so they can be tested.
import type { Tone } from "@/ui/forms";

type T = (k: string, v?: Record<string, string | number>) => string;

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "March 2026" (or "Mar" when short) from a row's monthISO, in the app's language. */
export function monthName(monthISO: string, t: T, short = false): string {
  const m = +monthISO.slice(5, 7) - 1;
  const name = (short ? SHORT : MONTHS)[m];
  if (!name) return monthISO;
  return short ? t(name) : `${t(name)} ${monthISO.slice(0, 4)}`;
}

/** The website's margin colours: red below 0, amber below 10%, green otherwise, grey when none. */
export function marginTone(margin: number | null): Tone {
  if (margin === null) return "grey";
  if (margin < 0) return "red";
  if (margin < 10) return "amber";
  return "green";
}

/** Bar heights for the month chart, scaled to the biggest sales or expenses figure; a figure above 0 gets at least 2. */
export function barHeights(months: { sales: number; expenses: number }[], max: number): { sales: number; expenses: number }[] {
  const top = Math.max(1, ...months.flatMap((m) => [m.sales, m.expenses]));
  const h = (v: number) => (v > 0 ? Math.max(2, Math.round((v / top) * max)) : 0);
  return months.map((m) => ({ sales: h(m.sales), expenses: h(m.expenses) }));
}

/** "N% of sales" under Profit, or null when there were no sales. */
export const profitShare = (profit: number, sales: number) => (sales ? Math.round((profit / sales) * 1000) / 10 : null);

/** The website's Reports page for the same year (By client, By product and Excel are there). */
export const reportWebPath = (year: number, fiscal: boolean) => `/reports?year=${year}${fiscal ? "&fy=1" : ""}`;

/** "2025–26" for a July–June year, "2026" otherwise (the website's yearLabel). */
export const yearLabel = (year: number, fiscal: boolean) => (fiscal ? `${year}–${String(year + 1).slice(2)}` : String(year));

/** How much higher or lower your rate was than the winner's, in %, or null. */
export const rateGap = (yourRate: number | null, theirs: number) => (yourRate ? Math.round(((yourRate - theirs) / theirs) * 1000) / 10 : null);
