import { localISO } from "@/features/money/money-logic";
import { useOnline } from "./online";
import { pickOptions } from "./offline-options";

type Opened<O> = { state: "ready"; options: O } | { state: "none" } | { state: "wait" };

/**
 * What a form that can save offline opens with: its own options (loaded now, or the copy saved on
 * the phone, with the date moved to today if older); offline with no copy, the general options
 * filled for it; offline with neither, "none" (the form says to open it once with the network).
 * "wait" means loading or an error, which the screen shows as usual.
 */
export function useOfflineOptions<O extends { draft: { dateISO: string } }>(query: { data: O | undefined }, fromGeneral: (today: string) => O | null): Opened<O> {
  const online = useOnline((s) => s.online);
  const today = localISO();
  if (query.data) return { state: "ready", options: pickOptions(query.data, () => null, today)! };
  if (online) return { state: "wait" };
  const general = fromGeneral(today);
  return general ? { state: "ready", options: general } : { state: "none" };
}
