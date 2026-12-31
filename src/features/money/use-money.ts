import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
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

/** Background loads of the general form options (no job or supplier chosen), so the forms can open offline. */
const GENERAL_FRESH_MS = 10 * 60_000;

/**
 * When the Money tab opens online, the forms that can save offline get their general options
 * loaded and kept on the phone: Record payment and Add cheque for everyone; Add a cost and Pay a
 * supplier for admins. At most every 10 minutes.
 */
export function usePrefetchFormOptions(isAdmin: boolean) {
  const client = useQueryClient();
  useEffect(() => {
    const opts = { staleTime: GENERAL_FRESH_MS };
    void client.prefetchQuery({ queryKey: qk.paymentOptions("{}"), queryFn: () => endpoints.paymentOptions({}), ...opts });
    void client.prefetchQuery({ queryKey: qk.chequeOptions, queryFn: endpoints.chequeOptions, ...opts });
    if (isAdmin) {
      void client.prefetchQuery({ queryKey: qk.expenseOptions("{}"), queryFn: () => endpoints.expenseOptions({}), ...opts });
      void client.prefetchQuery({ queryKey: qk.payOptions("{}"), queryFn: () => endpoints.payOptions({}), ...opts });
    }
  }, [client, isAdmin]);
}
