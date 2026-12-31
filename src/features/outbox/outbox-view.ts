import type { ExpenseInput, PayDraft, PaymentDraft } from "@/api/types";
import type { OutboxItem, OutboxKind, OutboxState } from "@/offline/outbox-logic";
import type { Tone } from "@/ui/forms";

export const KIND_LABEL: Record<OutboxKind, string> = {
  payment: "Payment",
  cheque: "Cheque",
  expense: "Cost",
  supplierPayment: "Supplier payment",
};

export const STATE_BADGE: Record<OutboxState, { label: string; tone: Tone }> = {
  waiting: { label: "Waiting", tone: "grey" },
  sending: { label: "Sending", tone: "green" },
  failed: { label: "Couldn't send", tone: "red" },
};

/**
 * The form a saved item opens in, with the parameters it was opened with (so the same options
 * load) and `outboxId`, which fills the form with what was saved and its request key.
 */
export function openRoute(i: OutboxItem): { pathname: string; params: Record<string, string> } {
  switch (i.kind) {
    case "payment": {
      const b = i.body as PaymentDraft;
      return { pathname: "/payments/new", params: { outboxId: i.id, workOrderId: b.workOrderId, invoiceId: b.invoiceId, type: b.type } };
    }
    case "cheque":
      return { pathname: "/cheques/new", params: { outboxId: i.id } };
    case "expense": {
      const b = i.body as ExpenseInput;
      return { pathname: "/expenses/new", params: { outboxId: i.id, workOrderId: b.workOrderId, supplierId: b.supplierId } };
    }
    case "supplierPayment": {
      const b = i.body as PayDraft;
      return { pathname: "/expenses/pay", params: { outboxId: i.id, supplierId: b.supplierId, expenseId: b.expenseId } };
    }
  }
}

