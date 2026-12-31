// Pure parts of phone alerts (no Expo or React), unit-tested in __tests__/push.test.ts.

import type { Lang } from "@/i18n/translate";

/** What the alerts switch and the alerts screen can end in. */
export type AlertsResult = "on" | "off" | "denied" | "unsupported" | "error";

/** The message the switch shows for a result, as an English key for t(). */
export const RESULT_MESSAGE: Record<AlertsResult, string | null> = {
  on: null,
  off: null,
  denied: "Alerts are turned off for Astha in the phone's settings.",
  unsupported: "Alerts don't work on this phone.",
  error: "Couldn't turn alerts on. Try again.",
};

/** What was last sent to the website for this phone, so it is sent again only when something changed. */
export type SentDevice = { userId: string; token: string; lang: Lang };

export const needsSending = (last: SentDevice | null, now: SentDevice) =>
  !last || last.userId !== now.userId || last.token !== now.token || last.lang !== now.lang;

/**
 * The notice an alert is about, from its data. Only a website path (one leading "/") is opened,
 * never another address, whatever the alert carries.
 */
export function noticeOf(data: unknown): { noticeId: string | null; href: string | null } {
  const d = (data && typeof data === "object" ? data : {}) as Record<string, unknown>;
  const noticeId = typeof d.noticeId === "string" && d.noticeId ? d.noticeId : null;
  const href = typeof d.href === "string" && d.href.startsWith("/") && !d.href.startsWith("//") ? d.href : null;
  return { noticeId, href };
}
