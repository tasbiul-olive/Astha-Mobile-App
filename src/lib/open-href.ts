import type { useRouter } from "expo-router";
import { useAuth } from "@/auth/store";
import { openOnWeb } from "./open-web";
import { routeFor } from "./route-for";

/**
 * Opens a record from a web address (Today items, search hits, notices): on the phone when its
 * screen exists, otherwise on the website.
 */
export function openHref(router: ReturnType<typeof useRouter>, href: string) {
  const route = routeFor(href, useAuth.getState().user?.role === "ADMIN");
  if (route) {
    router.push(route as never);
    return;
  }
  void openOnWeb(href);
}
