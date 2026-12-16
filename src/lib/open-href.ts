import type { useRouter } from "expo-router";
import { openOnWeb } from "./open-web";

/**
 * Opens a record from a web address (Today items, search hits, notices): on the phone when its
 * screen exists, otherwise on the website.
 */
export function openHref(router: ReturnType<typeof useRouter>, href: string) {
  const path = href.split(/[?#]/)[0] ?? "";
  const m = path.match(/^\/(quotations|work-orders)\/([^/]+)$/);
  if (m && m[2] !== "new") {
    router.push(m[1] === "quotations" ? { pathname: "/quotations/[id]", params: { id: m[2]! } } : { pathname: "/jobs/[id]", params: { id: m[2]! } });
    return;
  }
  void openOnWeb(href);
}
