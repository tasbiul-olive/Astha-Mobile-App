import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { create } from "zustand";
import { endpoints } from "@/api";
import { qk } from "@/api/query";
import type { ChequeTab } from "@/api/types";
import { useAuth } from "@/auth/store";

/** "costs" is for admins only. */
export type MoneyView = "payments" | "cheques" | "bills" | "costs";

/** The list the Money tab shows, kept while the app is open. */
export const useMoneyView = create<{ view: MoneyView; setView: (v: MoneyView) => void; chequeTab: ChequeTab; setChequeTab: (t: ChequeTab) => void }>()((set) => ({
  view: "payments",
  setView: (view) => set({ view }),
  chequeTab: "WAITING",
  setChequeTab: (chequeTab) => set({ chequeTab }),
}));

export const useIsAdmin = () => useAuth((s) => s.user?.role === "ADMIN");

export const useMoneySummary = () => useQuery({ queryKey: qk.money, queryFn: endpoints.money });

export const usePayments = (type: string, q: string) =>
  useInfiniteQuery({
    queryKey: qk.payments(type, q),
    queryFn: ({ pageParam }) => endpoints.payments({ type: type || undefined, q: q || undefined, before: pageParam || undefined }),
    initialPageParam: "",
    getNextPageParam: (last) => last.nextBefore ?? undefined,
  });

export const usePayment = (id: string) => useQuery({ queryKey: qk.payment(id), queryFn: () => endpoints.payment(id), enabled: !!id });
export const useBillsDue = () => useQuery({ queryKey: qk.billsDue, queryFn: endpoints.billsDue });
export const useCheques = (tab: ChequeTab, highlight?: string) => useQuery({ queryKey: qk.cheques(tab, highlight), queryFn: () => endpoints.cheques(tab, highlight) });
export const useCashBook = () => useQuery({ queryKey: qk.accounts, queryFn: endpoints.accounts });
