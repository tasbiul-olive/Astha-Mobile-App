import { useQuery } from "@tanstack/react-query";
import { endpoints } from "@/api";
import { qk } from "@/api/query";

export const useToday = () => useQuery({ queryKey: qk.today, queryFn: endpoints.today });

/** Unread bell count, from /me. */
export const useUnreadCount = () =>
  useQuery({ queryKey: qk.me, queryFn: endpoints.me, select: (me) => me.unreadNotifications, refetchInterval: 60_000 });
