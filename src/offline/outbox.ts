import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { afterRestart, newItem, replaceBody, type OutboxBody, type OutboxItem, type OutboxKind } from "./outbox-logic";

type OutboxState = {
  items: OutboxItem[];
  add: (p: { kind: OutboxKind; userId: string; requestKey: string; body: OutboxBody; label: string; amount: number }) => OutboxItem;
  update: (id: string, change: (i: OutboxItem) => OutboxItem) => void;
  /** Saved again after the user fixed it, still offline. */
  resave: (id: string, body: OutboxBody, label: string, amount: number) => void;
  remove: (id: string) => void;
  /** Logging out with items waiting, after the user said yes. */
  removeUser: (userId: string) => void;
};

const id = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

/**
 * Payments, cheques, costs and supplier payments saved with no network, kept on the phone
 * (app state, like the language: architecture decision M-ADR-006) until they are sent.
 */
export const useOutbox = create<OutboxState>()(
  persist(
    (set) => ({
      items: [],
      add: (p) => {
        const item = newItem({ ...p, id: id(), now: Date.now() });
        set((s) => ({ items: [...s.items, item] }));
        return item;
      },
      update: (itemId, change) => set((s) => ({ items: s.items.map((i) => (i.id === itemId ? change(i) : i)) })),
      resave: (itemId, body, label, amount) => set((s) => ({ items: s.items.map((i) => (i.id === itemId ? replaceBody(i, body, label, amount, Date.now()) : i)) })),
      remove: (itemId) => set((s) => ({ items: s.items.filter((i) => i.id !== itemId) })),
      removeUser: (userId) => set((s) => ({ items: s.items.filter((i) => i.userId !== userId) })),
    }),
    {
      name: "astha-outbox",
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ items: s.items }),
      onRehydrateStorage: () => (state) => {
        if (state) useOutbox.setState({ items: afterRestart(state.items) });
      },
    },
  ),
);
