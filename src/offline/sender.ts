import { AppState } from "react-native";
import { endpoints } from "@/api";
import { ApiError } from "@/api/client";
import { refreshCosts, refreshMoney } from "@/api/query";
import type { ChequeInput, ExpenseInput, PayDraft, PaymentDraft } from "@/api/types";
import { useAuth } from "@/auth/store";
import { isOnline, useOnline } from "./online";
import { useOutbox } from "./outbox";
import { markRefused, markRetry, markSending, markStopped, nextToSend, nextWakeAt, outcomeOf, wakeAll, type OutboxItem } from "./outbox-logic";

/** Sends one item with the key its form was opened with. */
function send(i: OutboxItem): Promise<unknown> {
  switch (i.kind) {
    case "payment":
      return endpoints.savePayment(i.body as PaymentDraft, i.requestKey);
    case "cheque":
      return endpoints.saveCheque(i.body as ChequeInput, i.requestKey);
    case "expense":
      return endpoints.saveExpense(i.body as ExpenseInput, i.requestKey);
    case "supplierPayment":
      return endpoints.paySupplier(i.body as PayDraft, i.requestKey);
  }
}

const refreshFor = (i: OutboxItem) => (i.kind === "payment" || i.kind === "cheque" ? refreshMoney() : refreshCosts());

let running = false;
let timer: ReturnType<typeof setTimeout> | null = null;

/** Sends what is due, one item at a time, oldest first; then sets a timer for the next retry. */
export async function flushOutbox() {
  if (running) return;
  running = true;
  try {
    for (;;) {
      const user = useAuth.getState();
      if (user.status !== "signedIn" || !user.user || !isOnline()) break;
      const item = nextToSend(useOutbox.getState().items, user.user.id, Date.now());
      if (!item) break;
      const { update, remove } = useOutbox.getState();
      update(item.id, markSending);
      try {
        await send(item);
        remove(item.id);
        await refreshFor(item);
      } catch (e) {
        const outcome = e instanceof ApiError ? outcomeOf(e.code, e.status) : "retry";
        if (outcome === "refused") update(item.id, (i) => markRefused(i, (e as ApiError).message));
        else if (outcome === "stop") {
          update(item.id, markStopped);
          break;
        } else update(item.id, (i) => markRetry(i, Date.now()));
      }
    }
  } finally {
    running = false;
    schedule();
  }
}

function schedule() {
  if (timer) clearTimeout(timer);
  timer = null;
  const at = nextWakeAt(useOutbox.getState().items, useAuth.getState().user?.id);
  if (at === null) return;
  timer = setTimeout(() => void flushOutbox(), Math.max(1_000, at - Date.now()));
}

/** Network back, app opened or a new login: everything waiting may go now. */
export function wakeOutbox() {
  useOutbox.setState((s) => ({ items: wakeAll(s.items, Date.now()) }));
  void flushOutbox();
}

let started = false;

/** Starts sending: at launch, when the network comes back, when the app comes to the front, after login. */
export function startOutbox() {
  if (started) return;
  started = true;
  useOnline.subscribe((s, prev) => {
    if (s.online && !prev.online) wakeOutbox();
  });
  AppState.addEventListener("change", (state) => {
    if (state === "active") wakeOutbox();
  });
  useAuth.subscribe((s, prev) => {
    if (s.status === "signedIn" && prev.status !== "signedIn") wakeOutbox();
  });
  useOutbox.persist.onFinishHydration(() => wakeOutbox());
  if (useOutbox.persist.hasHydrated()) wakeOutbox();
}
