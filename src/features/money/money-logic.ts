// Pure helpers for the Money tab, kept free of React so they can be tested.
import type { ChequeRow, ChequeStatus, PaymentMethod, PaymentType } from "@/api/types";
import type { Tone } from "@/ui/forms";

type T = (k: string, v?: Record<string, string | number>) => string;

/** Same labels as the website (src/lib/work-order.ts). */
export const PAYMENT_TYPE_LABEL: Record<PaymentType, string> = {
  ADVANCE: "Advance",
  BILL: "Bill payment",
  SECURITY_RETURN: "Retention / security returned",
};
export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  BANK_TRANSFER: "Bank transfer",
  CHEQUE: "Cheque",
  CASH: "Cash",
  MOBILE_BANKING: "Mobile banking (bKash, Nagad…)",
};

/** The website's cheque status colours and words. */
export const CHEQUE_STATUS: Record<ChequeStatus, { label: string; tone: Tone }> = {
  RECEIVED: { label: "To deposit", tone: "blue" },
  DEPOSITED: { label: "Deposited", tone: "amber" },
  CLEARED: { label: "Cleared", tone: "green" },
  BOUNCED: { label: "Bounced", tone: "red" },
  RETURNED: { label: "Returned", tone: "grey" },
};

/** What each move's button says. */
export const MOVE_LABEL: Record<ChequeStatus, string> = {
  RECEIVED: "Back to in hand",
  DEPOSITED: "Deposited",
  CLEARED: "Cleared",
  BOUNCED: "Bounced",
  RETURNED: "Returned",
};

/** Amounts as typed, with commas allowed (৳1,20,000), like the website's parseAmount. Empty is 0. */
export function parseAmount(v: string): number {
  const n = Number(v.replace(/[৳,\s]/g, ""));
  return Number.isFinite(n) ? n : NaN;
}

const r2 = (n: number) => Math.round(n * 100) / 100;

/** What reached the account: amount − VAT − AIT − retention (the website's netOfDeductions). */
export function netPreview(gross: string, vat: string, ait: string, retention: string): number | null {
  const [g, v, a, r] = [gross, vat, ait, retention].map((x) => (x.trim() ? parseAmount(x) : 0));
  if ([g, v, a, r].some((x) => x === undefined || Number.isNaN(x))) return null;
  return r2(g! - v! - a! - r!);
}

/** A percent of an amount, rounded to paisa, for the VAT/AIT quick buttons. */
export function percentOf(gross: string, rate: number): string {
  const g = parseAmount(gross);
  if (!Number.isFinite(g) || g <= 0) return "";
  return String(r2((g * rate) / 100));
}

/** Help before Save; the server checks again with its own rules and messages. */
export function paymentProblem(d: { workOrderId: string; dateISO: string; grossAmount: string; vatDeducted: string; aitDeducted: string; retentionHeld: string }): string | null {
  if (!d.workOrderId) return "Choose the work order this payment is for.";
  const g = parseAmount(d.grossAmount);
  if (!Number.isFinite(g) || g <= 0) return "Enter the amount this payment settles.";
  for (const v of [d.vatDeducted, d.aitDeducted, d.retentionHeld]) {
    const n = v.trim() ? parseAmount(v) : 0;
    if (!Number.isFinite(n) || n < 0) return "VAT, AIT and retention must be numbers of 0 or more.";
  }
  const net = netPreview(d.grossAmount, d.vatDeducted, d.aitDeducted, d.retentionHeld);
  if (net === null || net < 0) return "VAT, AIT and retention together can't be more than the amount.";
  if (!isISODate(d.dateISO)) return "Choose the date the money came in.";
  return null;
}

export const isISODate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);

/** The phone's own date as YYYY-MM-DD. */
export function localISO(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Whole days from one YYYY-MM-DD to another. */
export function daysBetween(fromISO: string, toISO: string): number {
  return Math.round((Date.UTC(+toISO.slice(0, 4), +toISO.slice(5, 7) - 1, +toISO.slice(8, 10)) - Date.UTC(+fromISO.slice(0, 4), +fromISO.slice(5, 7) - 1, +fromISO.slice(8, 10))) / 864e5);
}

/** "12 Dec 2026" from YYYY-MM-DD. */
export function shortDate(iso: string | null | undefined): string {
  if (!iso || !isISODate(iso)) return "";
  const m = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][+iso.slice(5, 7) - 1];
  return `${+iso.slice(8, 10)} ${m} ${iso.slice(0, 4)}`;
}

/** The line under a cheque, as on the website's Cheques page, with its colour. */
export function chequeStatusLine(c: Pick<ChequeRow, "status" | "chequeDateISO" | "depositedDateISO" | "clearedDateISO" | "bouncedDateISO">, today: string, t: T): { text: string; tone: Tone } {
  if (c.status === "RECEIVED") {
    const d = daysBetween(today, c.chequeDateISO);
    if (d < 0) return { text: t("{n} days past its date", { n: -d }), tone: "red" };
    if (d === 0) return { text: t("Deposit today"), tone: "red" };
    return { text: t("Can deposit in {n} days", { n: d }), tone: "grey" };
  }
  if (c.status === "DEPOSITED") {
    const d = c.depositedDateISO ? daysBetween(c.depositedDateISO, today) : 0;
    return { text: t("In bank {n} days, check if it cleared", { n: Math.max(0, d) }), tone: "amber" };
  }
  if (c.status === "CLEARED") return { text: `${t("Cleared")} ${shortDate(c.clearedDateISO)}`.trim(), tone: "green" };
  if (c.status === "BOUNCED") return { text: `${t("Bounced")} ${shortDate(c.bouncedDateISO)}`.trim(), tone: "red" };
  return { text: t("Returned"), tone: "grey" };
}

/** Days past the date a bill became overdue (0 when not overdue). */
export const overdueDays = (overdueFromISO: string, today: string) => Math.max(0, daysBetween(overdueFromISO, today));

/** A random key for one form, sent as Idempotency-Key so a repeat of the same save is saved once. */
export function newRequestKey(): string {
  const abc = "abcdefghijklmnopqrstuvwxyz0123456789";
  let s = "";
  for (let i = 0; i < 20; i++) s += abc[Math.floor(Math.random() * abc.length)];
  return `${Date.now().toString(36)}-${s}`;
}
