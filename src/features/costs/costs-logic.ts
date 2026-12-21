// Pure helpers for costs and suppliers, kept free of React so they can be tested.
import type { LedgerRow, PayBill } from "@/api/types";
import { formatBdt } from "@/lib/money";
import { PAYMENT_METHOD_LABEL, isISODate, parseAmount, shortDate } from "../money/money-logic";

type T = (k: string, v?: Record<string, string | number>) => string;

const DUE = 0.009;

/** What a cost was: its description, or its category when there is none (the Expenses page). */
export const expenseTitle = (e: { description: string | null; category: string }) => e.description || e.category;

/** "Paper · bill 123" under an expense row. */
export const expenseSub = (e: { category: string; reference: string | null }, t: T) => (e.reference ? `${e.category} · ${t("bill {ref}", { ref: e.reference })}` : e.category);

/** "12 Dec 2026 · Bill 45 · 120gsm offset" for a bill in a picker or the unpaid list. */
export const billLabel = (b: Pick<PayBill, "dateISO" | "reference" | "description" | "category">, t: T) =>
  [shortDate(b.dateISO), b.reference ? t("Bill {ref}", { ref: b.reference }) : "", b.description || b.category].filter(Boolean).join(" · ");

/** What is owed to a supplier, or "Paid in advance ৳X" when they were paid more. */
export function dueText(due: number, t: T): { text: string; owing: boolean } {
  if (due < -DUE) return { text: t("Paid in advance {v}", { v: formatBdt(-due) }), owing: false };
  return { text: formatBdt(Math.max(0, due)), owing: due > DUE };
}

/** How much of a typed payment is more than what is owed (0 when it isn't). A hint only; the server saves what was typed. */
export function paidInAdvance(amount: string, owed: number): number {
  const n = parseAmount(amount);
  if (!Number.isFinite(n) || n <= 0) return 0;
  const extra = Math.round((n - Math.max(0, owed)) * 100) / 100;
  return extra > DUE ? extra : 0;
}

/** Help before saving a cost; the server checks again with its own rules and messages. */
export function costProblem(d: { category: string; amount: string; dateISO: string }): string | null {
  if (!d.category.trim()) return "Choose or type a category.";
  const n = parseAmount(d.amount);
  if (!Number.isFinite(n) || n <= 0) return "Enter the amount.";
  if (!isISODate(d.dateISO)) return "Choose the date.";
  return null;
}

/** Help before saving a supplier payment. */
export function payProblem(d: { supplierId: string; expenseId: string; amount: string; dateISO: string }, standalone: boolean): string | null {
  if (!standalone && !d.supplierId) return "Choose the supplier you paid.";
  const n = parseAmount(d.amount);
  if (!Number.isFinite(n) || n <= 0) return "Enter the amount paid.";
  if (!isISODate(d.dateISO)) return "Choose the payment date.";
  return null;
}

/** A ledger line in words, as the website's supplier page builds it (same English keys, so its Bangla applies). */
export function ledgerLine(r: LedgerRow, t: T): { text: string; sub: string } {
  if (r.kind === "bill") {
    return {
      text: [r.category, r.description].filter(Boolean).join(" · "),
      sub: [r.reference ? t("Bill {ref}", { ref: r.reference }) : "", r.jobTitle ? t("Job: {title}", { title: r.jobTitle }) : t("Overhead")].filter(Boolean).join(" · "),
    };
  }
  const how = r.method ? t(PAYMENT_METHOD_LABEL[r.method]) : "";
  return {
    text: `${t("Paid")} · ${how}${r.paymentReference ? ` ${r.paymentReference}` : ""}`,
    sub: r.forBill ? (r.forBill.reference ? t("For bill {ref}", { ref: r.forBill.reference }) : t("For {what}", { what: r.forBill.description ?? t("a bill") })) : (r.notes ?? ""),
  };
}

/** Whether a form has anything typed that leaving would lose. */
export function isDirty<D extends Record<string, unknown>>(start: D, now: D): boolean {
  return Object.keys(now).some((k) => now[k] !== start[k]);
}
