import { Alert } from "react-native";
import { ApiError } from "@/api/client";
import { useAuth } from "@/auth/store";
import { isOnline } from "./online";
import { useOutbox } from "./outbox";
import type { OutboxBody, OutboxItem, OutboxKind } from "./outbox-logic";
import { flushOutbox } from "./sender";

type T = (key: string, vars?: Record<string, string | number>) => string;

/** The saved item a form was opened for from Waiting to send, if any. */
export function savedItem(outboxId: string | undefined, kind: OutboxKind): OutboxItem | undefined {
  if (!outboxId) return undefined;
  const item = useOutbox.getState().items.find((i) => i.id === outboxId);
  return item && item.kind === kind && item.userId === useAuth.getState().user?.id ? item : undefined;
}

/** A failed save that should be offered to the outbox: no network at all. */
export const isOfflineError = (e: unknown) => e instanceof ApiError && e.code === "offline";

/** Whether to skip the server and ask straight away, because the phone knows it is offline. */
export const knownOffline = () => !isOnline();

/**
 * Asks "No network. Save it to send later?" and, on yes, puts the form in the outbox with the
 * form's own request key (or saves the changes to the item it was opened from).
 */
export function offerSaveLater(p: {
  t: T;
  kind: OutboxKind;
  body: OutboxBody;
  requestKey: string;
  label: string;
  amount: number;
  outboxId?: string;
  onSaved: () => void;
}) {
  const userId = useAuth.getState().user?.id;
  if (!userId) return;
  Alert.alert(p.t("No network. Save it to send later?"), p.t("It stays on this phone and is sent when you're online."), [
    { text: p.t("Not now"), style: "cancel" },
    {
      text: p.t("Save to send later"),
      onPress: () => {
        const { add, resave, items } = useOutbox.getState();
        if (p.outboxId && items.some((i) => i.id === p.outboxId)) resave(p.outboxId, p.body, p.label, p.amount);
        else add({ kind: p.kind, userId, requestKey: p.requestKey, body: p.body, label: p.label, amount: p.amount });
        Alert.alert(p.t("Saved on this phone"), p.t("It will be sent when you're online."), [{ text: p.t("Done"), onPress: p.onSaved }]);
      },
    },
  ]);
}

/** After an online save of a form opened from Waiting to send: the item is done. */
export function doneWithSaved(outboxId: string | undefined) {
  if (outboxId) useOutbox.getState().remove(outboxId);
  void flushOutbox();
}
