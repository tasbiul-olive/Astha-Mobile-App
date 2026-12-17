import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { endpoints } from "@/api";
import { qk } from "@/api/query";
import type { QuoteFilter } from "@/api/types";

export const useQuotesByClient = (status: QuoteFilter) => useQuery({ queryKey: qk.quotesByClient(status), queryFn: () => endpoints.quotesByClient(status) });

/** Pages of 30, newest first. */
export const useQuoteList = (status: QuoteFilter, clientId?: string) =>
  useInfiniteQuery({
    queryKey: qk.quotes(status, clientId),
    queryFn: ({ pageParam }) => endpoints.quotes({ status, clientId, before: pageParam || undefined }),
    initialPageParam: "",
    getNextPageParam: (last) => last.nextBefore ?? undefined,
  });

export const useQuote = (id: string) => useQuery({ queryKey: qk.quote(id), queryFn: () => endpoints.quote(id), enabled: !!id });
