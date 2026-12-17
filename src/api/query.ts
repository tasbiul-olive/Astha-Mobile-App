import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "./client";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Don't retry what retrying can't fix (signed out, admin only, bad request).
      retry: (count, error) => count < 2 && (!(error instanceof ApiError) || error.code === "offline" || error.code === "server_error"),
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
};

/** After any change to quotations, jobs or bills: these lists and Today may have changed. */
export const refreshSales = () =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: ["quotes"] }),
    queryClient.invalidateQueries({ queryKey: ["jobs"] }),
    queryClient.invalidateQueries({ queryKey: ["today"] }),
    queryClient.invalidateQueries({ queryKey: ["me"] }),
  ]);
