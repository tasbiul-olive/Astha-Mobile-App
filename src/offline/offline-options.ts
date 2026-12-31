// Offline forms: which saved options a form may open from, and how the general (no-parameter)
// options are filled for the job, bill or supplier the form was opened for. Only the forms' own
// existing pick rules are used here, never new business rules. Pure, so it is unit-tested.

import type { ExpenseOptions, PayOptions, PaymentOptions, PaymentType } from "@/api/types";

/** The query key text of a form's options with no parameters (JSON.stringify drops undefined). */
export const GENERAL = "{}";

/** A saved draft dated before today opens with today's date. */
export const todayIfOlder = (dateISO: string, today: string) => (dateISO && dateISO < today ? today : dateISO);

/**
 * Record payment from the general options, for a job and maybe a bill. The bill is the one asked
 * for, or the oldest one with money left, and the amount its balance: the form's own pickJob /
 * pickBill rules. A payment opened from a cheque can't be made this way: linking the payment to
 * the cheque is the website's work, so it needs that cheque's own saved options (null here).
 */
export function paymentFromGeneral(
  general: PaymentOptions,
  p: { workOrderId?: string; invoiceId?: string; type?: string; chequeId?: string },
  today: string,
): PaymentOptions | null {
  if (p.chequeId) return null;
  const type: PaymentType = p.type === "ADVANCE" || p.type === "SECURITY_RETURN" ? p.type : "BILL";
  const job = general.workOrders.find((w) => w.id === p.workOrderId);
  const bill = type === "BILL" ? (job?.bills.find((b) => b.id === p.invoiceId) ?? job?.bills.find((b) => b.balance > 0.009)) : undefined;
  return {
    ...general,
    draft: {
      ...general.draft,
      workOrderId: job?.id ?? "",
      invoiceId: bill?.id ?? "",
      type,
      chequeId: "",
      dateISO: today,
      grossAmount: bill ? String(bill.balance) : "",
    },
  };
}

/** Add a cost from the general options: the job and supplier asked for, the supplier's category when none is chosen. */
export function expenseFromGeneral(general: ExpenseOptions, p: { workOrderId?: string; supplierId?: string }, today: string): ExpenseOptions {
  const job = general.workOrders.find((w) => w.id === p.workOrderId);
  const supplier = general.suppliers.find((s) => s.id === p.supplierId);
  return {
    ...general,
    draft: {
      ...general.draft,
      workOrderId: job?.id ?? "",
      supplierId: supplier?.id ?? "",
      category: general.draft.category || supplier?.category || "",
      dateISO: today,
    },
  };
}

/**
 * Pay a supplier from the general options: the supplier asked for (amount = what is owed), or a
 * bill of theirs (amount = what is unpaid on it), as the form's pickSupplier / pickBill do. An
 * expense with no supplier is not in the general options, so it needs its own saved options.
 */
export function payFromGeneral(general: PayOptions, p: { supplierId?: string; expenseId?: string }, today: string): PayOptions | null {
  const supplier = p.supplierId
    ? general.suppliers.find((s) => s.id === p.supplierId)
    : p.expenseId
      ? general.suppliers.find((s) => s.bills.some((b) => b.id === p.expenseId))
      : undefined;
  if (p.expenseId && !supplier) return null;
  const bill = supplier?.bills.find((b) => b.id === p.expenseId);
  const amount = bill ? String(bill.unpaid) : supplier && supplier.due > 0 ? String(supplier.due) : "";
  return { ...general, standalone: null, draft: { ...general.draft, supplierId: supplier?.id ?? "", expenseId: bill?.id ?? "", amount, dateISO: today } };
}

/** The options a form opens with: the exact saved ones (date moved to today if older), else the general ones filled. */
export function pickOptions<O extends { draft: { dateISO: string } }>(exact: O | undefined, fromGeneral: () => O | null, today: string): O | null {
  if (exact) return { ...exact, draft: { ...exact.draft, dateISO: todayIfOlder(exact.draft.dateISO, today) } };
  return fromGeneral();
}

