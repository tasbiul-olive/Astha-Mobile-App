// Pure rules of the outbox: what is saved, what goes next, how long to wait after a failure.
// No React, storage or network here, so it is unit-tested (__tests__/outbox.test.ts).

import type { ChequeInput, ExpenseInput, PayDraft, PaymentDraft } from "@/api/types";

export type OutboxKind = "payment" | "cheque" | "expense" | "supplierPayment";
export type OutboxState = "waiting" | "sending" | "failed";

export type OutboxBody = PaymentDraft | ChequeInput | ExpenseInput | PayDraft;

export type OutboxItem = {
  id: string;
  kind: OutboxKind;
  /** Only this user's login ever sends it. */
  userId: string;
  /** The Idempotency-Key of the form it was typed in, so a save that reached the server once is not saved twice. */
  requestKey: string;
  body: OutboxBody;
  /** Client, supplier or job, as shown in the Waiting to send list. */
  label: string;
  amount: number;
  savedAt: number;
  state: OutboxState;
  /** The server's message when it refused the item. */
  error: string | null;
  tries: number;
  nextTryAt: number;
};

/** Waits after failed tries that may work later (no network, server error): 30 s, 2 min, 10 min, then 30 min. */
export const RETRY_WAITS_MS = [30_000, 120_000, 600_000, 1_800_000];
export const retryWait = (tries: number): number => RETRY_WAITS_MS[Math.min(Math.max(tries, 1), RETRY_WAITS_MS.length) - 1] ?? 1_800_000;

/** Days after which Today warns that something is still waiting. */
export const OLD_AFTER_DAYS = 3;

export function newItem(p: { id: string; kind: OutboxKind; userId: string; requestKey: string; body: OutboxBody; label: string; amount: number; now: number }): OutboxItem {
  return { ...p, savedAt: p.now, state: "waiting", error: null, tries: 0, nextTryAt: p.now };
}

/** The items a user sees, oldest first. */
export const itemsOf = (items: OutboxItem[], userId: string | null | undefined) =>
  userId ? items.filter((i) => i.userId === userId).sort((a, b) => a.savedAt - b.savedAt) : [];

/** The next item to send for this user: the oldest waiting one whose wait is over. One at a time. */
export function nextToSend(items: OutboxItem[], userId: string | null | undefined, now: number): OutboxItem | null {
  const mine = itemsOf(items, userId);
  if (mine.some((i) => i.state === "sending")) return null;
  return mine.find((i) => i.state === "waiting" && i.nextTryAt <= now) ?? null;
}

/** When the next waiting item is due, to set a timer; null when nothing waits. */
export function nextWakeAt(items: OutboxItem[], userId: string | null | undefined): number | null {
  const times = itemsOf(items, userId)
    .filter((i) => i.state === "waiting")
    .map((i) => i.nextTryAt);
  return times.length ? Math.min(...times) : null;
}

/** What to do with an error from sending an item. */
export type SendOutcome = "retry" | "refused" | "stop";

/**
 * - retry: no network, server error or an expired token the client couldn't swap; try again later.
 * - stop: this phone is signed out or the user can't use the app now; keep everything, send nothing.
 * - refused: the server checked it and said no (its message is shown); the user fixes or deletes it.
 */
export function outcomeOf(code: string | undefined, status?: number): SendOutcome {
  if (!code || code === "offline" || code === "server_error" || code === "token_expired") return "retry";
  if (code === "signed_out" || code === "wrong_login" || code === "access_removed" || code === "must_change_password") return "stop";
  if (status !== undefined && status >= 500) return "retry";
  return "refused";
}

export const markSending = (i: OutboxItem): OutboxItem => ({ ...i, state: "sending" });
export const markRetry = (i: OutboxItem, now: number): OutboxItem => {
  const tries = i.tries + 1;
  return { ...i, state: "waiting", tries, nextTryAt: now + retryWait(tries) };
};
export const markRefused = (i: OutboxItem, message: string): OutboxItem => ({ ...i, state: "failed", error: message });
/** Signed out while sending: back to waiting, untouched, for when the same user logs in again. */
export const markStopped = (i: OutboxItem): OutboxItem => ({ ...i, state: "waiting" });

/** At launch an item left "sending" (the app was closed mid-send) is sent again with the same key, which is safe. */
export const afterRestart = (items: OutboxItem[]) => items.map((i) => (i.state === "sending" ? { ...i, state: "waiting" as const } : i));

/** The network came back or the app opened: waiting items may go now. */
export const wakeAll = (items: OutboxItem[], now: number) => items.map((i) => (i.state === "waiting" ? { ...i, nextTryAt: Math.min(i.nextTryAt, now) } : i));

/** The user fixed a refused item and it couldn't be sent (offline again): save the new form, waiting. */
export const replaceBody = (i: OutboxItem, body: OutboxBody, label: string, amount: number, now: number): OutboxItem => ({
  ...i,
  body,
  label,
  amount,
  state: "waiting",
  error: null,
  tries: 0,
  nextTryAt: now,
});

export const hasOld = (items: OutboxItem[], userId: string | null | undefined, now: number) =>
  itemsOf(items, userId).some((i) => now - i.savedAt > OLD_AFTER_DAYS * 86_400_000);
