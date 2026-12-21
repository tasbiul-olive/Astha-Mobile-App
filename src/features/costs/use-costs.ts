import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useNavigation } from "expo-router";
import { useEffect, useRef } from "react";
import { Alert } from "react-native";
import { endpoints } from "@/api";
import { qk } from "@/api/query";
import { create } from "zustand";
import { useT } from "@/i18n";

export type CostKind = "" | "job" | "overhead";

export const useCostsSummary = (enabled = true) => useQuery({ queryKey: qk.costs, queryFn: endpoints.costs, enabled });

export const useExpenses = (kind: CostKind, unpaid: boolean, q: string) =>
  useInfiniteQuery({
    queryKey: qk.expenses(kind, unpaid, q),
    queryFn: ({ pageParam }) => endpoints.expenses({ kind: kind || undefined, unpaid: unpaid ? "1" : undefined, q: q || undefined, before: pageParam || undefined }),
    initialPageParam: "",
    getNextPageParam: (last) => last.nextBefore ?? undefined,
  });

export const useExpense = (id: string) => useQuery({ queryKey: qk.expense(id), queryFn: () => endpoints.expense(id), enabled: !!id });
export const useSuppliers = (q: string) => useQuery({ queryKey: qk.suppliers(q), queryFn: () => endpoints.suppliers(q || undefined) });
export const useSupplier = (id: string) => useQuery({ queryKey: qk.supplier(id), queryFn: () => endpoints.supplier(id), enabled: !!id });

/**
 * Asks "Discard this?" when leaving a form with typed values (back button, swipe or Cancel).
 * Call `allowLeave()` just before going back after a save.
 */
type LeaveEvent = { preventDefault(): void; data: { action: unknown } };
type LeaveNavigation = { addListener(name: "beforeRemove", cb: (e: LeaveEvent) => void): () => void; dispatch(action: unknown): void };

export function useDiscardGuard(dirty: boolean) {
  const t = useT();
  // The stack's "beforeRemove" event (React Navigation under Expo Router), typed here because
  // Expo Router's own types leave it out.
  const navigation = useNavigation() as unknown as LeaveNavigation;
  const allowed = useRef(false);
  useEffect(() => {
    const off = navigation.addListener("beforeRemove", (e) => {
      if (!dirty || allowed.current) return;
      e.preventDefault();
      Alert.alert(t("Discard this?"), t("What you typed will be lost."), [
        { text: t("Keep editing"), style: "cancel" },
        { text: t("Discard"), style: "destructive", onPress: () => navigation.dispatch(e.data.action) },
      ]);
    });
    return off;
  }, [navigation, dirty, t]);
  return { allowLeave: () => (allowed.current = true) };
}

/** A supplier just made in the quick form, handed back to the Add a cost form that opened it. */
export const useNewSupplier = create<{ made: { id: string; name: string; category: string | null } | null; hand: (s: { id: string; name: string; category: string | null }) => void; take: () => void }>()((set) => ({
  made: null,
  hand: (made) => set({ made }),
  take: () => set({ made: null }),
}));
