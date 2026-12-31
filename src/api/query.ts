import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "./client";

/** Loaded data is kept 7 days, so the saved copy on the phone (src/offline/persist.ts) can show it offline. */
const KEEP_MS = 7 * 86_400_000;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: KEEP_MS,
      // Don't retry what retrying can't fix (signed out, admin only, bad request).
      retry: (count, error) => count < 2 && (!(error instanceof ApiError) || error.code === "offline" || error.code === "server_error"),
    },
    mutations: {
      // Saves never wait silently for the network: offline they fail at once, and the four forms
      // that can save offline offer the outbox (src/offline/save-later.ts).
      networkMode: "always",
    },
  },
});

/** Query keys in one place, so screens and refreshes agree. */
export const qk = {
  me: ["me"] as const,
  today: ["today"] as const,
  notifications: ["notifications"] as const,
  search: (q: string) => ["search", q] as const,
  quotesByClient: (status: string) => ["quotes", "by-client", status] as const,
  quotes: (status: string, clientId?: string) => ["quotes", "list", status, clientId ?? ""] as const,
  quote: (id: string) => ["quotes", "detail", id] as const,
  quoteOptions: ["quotes", "options"] as const,
  products: (q: string) => ["products", q] as const,
  paperPrices: ["paper-prices"] as const,
  jobs: (status: string) => ["jobs", "list", status] as const,
  job: (id: string) => ["jobs", "detail", id] as const,
  money: ["money", "summary"] as const,
  payments: (type: string, q: string) => ["money", "payments", type, q] as const,
  payment: (id: string) => ["money", "payment", id] as const,
  paymentOptions: (key: string) => ["money", "payment-options", key] as const,
  billsDue: ["money", "bills-due"] as const,
  cheques: (tab: string, highlight?: string) => ["money", "cheques", tab, highlight ?? ""] as const,
  chequeOptions: ["money", "cheque-options"] as const,
  accounts: ["money", "accounts"] as const,
  costs: ["costs", "summary"] as const,
  expenses: (kind: string, unpaid: boolean, q: string) => ["costs", "expenses", kind, unpaid ? "1" : "", q] as const,
  expense: (id: string) => ["costs", "expense", id] as const,
  expenseOptions: (key: string) => ["costs", "expense-options", key] as const,
  payOptions: (key: string) => ["costs", "pay-options", key] as const,
  suppliers: (q: string) => ["costs", "suppliers", q] as const,
  supplier: (id: string) => ["costs", "supplier", id] as const,
  report: (year: number | undefined, fiscal: boolean) => ["reports", year ?? 0, fiscal ? "fy" : "cal"] as const,
};

/** After any change to quotations, jobs or bills: these lists and Today may have changed. */
export const refreshSales = () =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: ["quotes"] }),
    queryClient.invalidateQueries({ queryKey: ["jobs"] }),
    queryClient.invalidateQueries({ queryKey: ["today"] }),
    queryClient.invalidateQueries({ queryKey: ["me"] }),
  ]);

/** After a payment or cheque change: money lists, the jobs' money, Today and the bell may have changed. */
export const refreshMoney = () =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: ["money"] }),
    queryClient.invalidateQueries({ queryKey: ["jobs"] }),
    queryClient.invalidateQueries({ queryKey: ["today"] }),
    queryClient.invalidateQueries({ queryKey: ["me"] }),
  ]);

/**
 * After a cost, a supplier payment or a new supplier: costs, suppliers and reports, and also the
 * money tiles and cash outlook (they count supplier dues), the jobs' costs and Today's
 * "Supplier bills to pay".
 */
export const refreshCosts = () =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: ["costs"] }),
    queryClient.invalidateQueries({ queryKey: ["reports"] }),
    queryClient.invalidateQueries({ queryKey: ["money"] }),
    queryClient.invalidateQueries({ queryKey: ["jobs"] }),
    queryClient.invalidateQueries({ queryKey: ["today"] }),
  ]);
