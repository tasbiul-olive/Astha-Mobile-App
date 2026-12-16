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
};
