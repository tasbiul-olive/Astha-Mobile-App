import type { ExpenseOptions, PayOptions, PaymentDraft, PaymentOptions } from "@/api/types";
import { expenseFromGeneral, payFromGeneral, paymentFromGeneral, pickOptions, todayIfOlder } from "@/offline/offline-options";
import {
  afterRestart,
  hasOld,
  itemsOf,
  markRefused,
  markRetry,
  markSending,
  markStopped,
  newItem,
  nextToSend,
  nextWakeAt,
  outcomeOf,
  replaceBody,
  retryWait,
  wakeAll,
  type OutboxItem,
} from "@/offline/outbox-logic";

const body = { workOrderId: "w1" } as unknown as PaymentDraft;
const item = (id: string, userId: string, savedAt: number): OutboxItem =>
  newItem({ id, kind: "payment", userId, requestKey: `key-${id}-123`, body, label: "Job", amount: 500, now: savedAt });

test("a new item waits, keeps the form's key and belongs to one user", () => {
  const i = item("a", "u1", 1000);
  expect(i).toMatchObject({ state: "waiting", tries: 0, nextTryAt: 1000, requestKey: "key-a-123", error: null });
  expect(itemsOf([i], "u2")).toEqual([]);
  expect(itemsOf([i], null)).toEqual([]);
});

test("items go one at a time, oldest first, only the user's own", () => {
  const items = [item("b", "u1", 2000), item("a", "u1", 1000), item("c", "u2", 500)];
  expect(nextToSend(items, "u1", 5000)?.id).toBe("a");
  expect(nextToSend(items, "u2", 5000)?.id).toBe("c");
  const sending = items.map((i) => (i.id === "a" ? markSending(i) : i));
  expect(nextToSend(sending, "u1", 5000)).toBeNull();
  expect(nextToSend(items, "u1", 500)).toBeNull();
});

test("a failure that may pass waits longer each time", () => {
  expect([1, 2, 3, 4, 9].map(retryWait)).toEqual([30_000, 120_000, 600_000, 1_800_000, 1_800_000]);
  const once = markRetry(markSending(item("a", "u1", 0)), 10_000);
  expect(once).toMatchObject({ state: "waiting", tries: 1, nextTryAt: 40_000 });
  expect(markRetry(once, 50_000).nextTryAt).toBe(170_000);
  expect(nextWakeAt([once], "u1")).toBe(40_000);
  expect(nextWakeAt([], "u1")).toBeNull();
});

test("the network coming back lets waiting items go at once", () => {
  const waiting = markRetry(item("a", "u1", 0), 10_000);
  const failed = markRefused(item("b", "u1", 0), "That expense no longer exists.");
  const [w, f] = wakeAll([waiting, failed], 20_000);
  expect(w!.nextTryAt).toBe(20_000);
  expect(f).toEqual(failed);
});

test("errors: retry later, refused with the server's message, or stop", () => {
  expect(["offline", "server_error", "token_expired", undefined].map((c) => outcomeOf(c))).toEqual(["retry", "retry", "retry", "retry"]);
  expect(outcomeOf("weird", 503)).toBe("retry");
  expect(["invalid", "missing_fields", "not_found", "admin_only", "cannot_send"].map((c) => outcomeOf(c, 400))).toEqual(["refused", "refused", "refused", "refused", "refused"]);
  expect(["signed_out", "access_removed", "must_change_password"].map((c) => outcomeOf(c, 401))).toEqual(["stop", "stop", "stop"]);
  expect(markRefused(item("a", "u1", 0), "No.")).toMatchObject({ state: "failed", error: "No." });
  expect(markStopped(markSending(item("a", "u1", 0))).state).toBe("waiting");
});

test("an item left sending when the app closed is sent again; a fixed item waits again", () => {
  expect(afterRestart([markSending(item("a", "u1", 0))])[0]!.state).toBe("waiting");
  const fixed = replaceBody(markRefused(item("a", "u1", 0), "No."), body, "New label", 700, 9_000);
  expect(fixed).toMatchObject({ state: "waiting", error: null, label: "New label", amount: 700, nextTryAt: 9_000, requestKey: "key-a-123" });
});

test("Today warns when something has waited more than 3 days", () => {
  const day = 86_400_000;
  expect(hasOld([item("a", "u1", 0)], "u1", 2 * day)).toBe(false);
  expect(hasOld([item("a", "u1", 0)], "u1", 4 * day)).toBe(true);
  expect(hasOld([item("a", "u2", 0)], "u1", 4 * day)).toBe(false);
});

// Offline forms

const payment: PaymentOptions = {
  workOrders: [
    { id: "w1", label: "WO-1 · Acme", due: 1500, bills: [ { id: "b0", invoiceNo: "INV-0", netPayable: 500, balance: 0 }, { id: "b1", invoiceNo: "INV-1", netPayable: 1000, balance: 1000 }, { id: "b2", invoiceNo: "INV-2", netPayable: 500, balance: 500 } ] },
  ],
  accounts: [],
  draft: { workOrderId: "", invoiceId: "", type: "BILL", dateISO: "2026-12-20", method: "BANK_TRANSFER", reference: "", bankAccount: "", accountId: "", chequeId: "", grossAmount: "", vatDeducted: "", aitDeducted: "", retentionHeld: "", notes: "" },
};

test("a saved draft dated before today opens with today", () => {
  expect(todayIfOlder("2026-12-20", "2026-12-31")).toBe("2026-12-31");
  expect(todayIfOlder("2026-12-31", "2026-12-31")).toBe("2026-12-31");
  expect(pickOptions(payment, () => null, "2026-12-31")!.draft.dateISO).toBe("2026-12-31");
  expect(pickOptions<PaymentOptions>(undefined, () => null, "2026-12-31")).toBeNull();
});

test("Record payment from the general options picks the bill as the form does", () => {
  const d = paymentFromGeneral(payment, { workOrderId: "w1" }, "2026-12-31")!.draft;
  expect(d).toMatchObject({ workOrderId: "w1", invoiceId: "b1", grossAmount: "1000", dateISO: "2026-12-31", type: "BILL" });
  expect(paymentFromGeneral(payment, { workOrderId: "w1", invoiceId: "b2" }, "2026-12-31")!.draft).toMatchObject({ invoiceId: "b2", grossAmount: "500" });
  expect(paymentFromGeneral(payment, { workOrderId: "w1", type: "ADVANCE" }, "2026-12-31")!.draft).toMatchObject({ invoiceId: "", grossAmount: "", type: "ADVANCE" });
  expect(paymentFromGeneral(payment, { workOrderId: "gone" }, "2026-12-31")!.draft.workOrderId).toBe("");
  // A cheque's payment is linked by the website, so it needs its own saved options.
  expect(paymentFromGeneral(payment, { chequeId: "c1" }, "2026-12-31")).toBeNull();
});

test("Add a cost from the general options fills the job, supplier and its category", () => {
  const general: ExpenseOptions = {
    suppliers: [{ id: "s1", label: "Paper mill", category: "Paper" }],
    workOrders: [{ id: "w1", label: "WO-1" }],
    categories: ["Paper"],
    accounts: [],
    draft: { dateISO: "2026-12-01", supplierId: "", workOrderId: "", category: "", description: "", reference: "", amount: "", notes: "" },
  };
  expect(expenseFromGeneral(general, { workOrderId: "w1", supplierId: "s1" }, "2026-12-31").draft).toMatchObject({ workOrderId: "w1", supplierId: "s1", category: "Paper", dateISO: "2026-12-31" });
  expect(expenseFromGeneral(general, {}, "2026-12-31").draft).toMatchObject({ workOrderId: "", supplierId: "", category: "" });
});

test("Pay a supplier from the general options fills what is owed or unpaid", () => {
  const general: PayOptions = {
    suppliers: [{ id: "s1", name: "Mill", due: 3000, bills: [{ id: "e1", label: "Bill 1", unpaid: 1200, dateISO: "2026-12-01", reference: "1", description: null, category: "Paper" }] }],
    standalone: null,
    accounts: [],
    draft: { supplierId: "", expenseId: "", amount: "", dateISO: "2026-12-01", method: "BANK_TRANSFER", reference: "", accountId: "", notes: "" },
  };
  expect(payFromGeneral(general, { supplierId: "s1" }, "2026-12-31")!.draft).toMatchObject({ supplierId: "s1", expenseId: "", amount: "3000", dateISO: "2026-12-31" });
  expect(payFromGeneral(general, { expenseId: "e1" }, "2026-12-31")!.draft).toMatchObject({ supplierId: "s1", expenseId: "e1", amount: "1200" });
  // An expense with no supplier isn't in the general options.
  expect(payFromGeneral(general, { expenseId: "lonely" }, "2026-12-31")).toBeNull();
});
