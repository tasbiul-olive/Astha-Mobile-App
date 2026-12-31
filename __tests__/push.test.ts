import { shortTime } from "@/lib/dates";
import { RESULT_MESSAGE, needsSending, noticeOf } from "@/push/push-logic";

test("the phone's token and language are sent again only when something changed", () => {
  const sent = { userId: "u1", token: "ExponentPushToken[abc]", lang: "en" as const };
  expect(needsSending(null, sent)).toBe(true);
  expect(needsSending(sent, { ...sent })).toBe(false);
  expect(needsSending(sent, { ...sent, lang: "bn" })).toBe(true);
  expect(needsSending(sent, { ...sent, token: "ExponentPushToken[new]" })).toBe(true);
  expect(needsSending(sent, { ...sent, userId: "u2" })).toBe(true);
});

test("a tapped alert opens only a website path", () => {
  expect(noticeOf({ noticeId: "n1", href: "/cheques?highlight=c1" })).toEqual({ noticeId: "n1", href: "/cheques?highlight=c1" });
  expect(noticeOf({ noticeId: "n1", href: "https://evil.example/x" })).toEqual({ noticeId: "n1", href: null });
  expect(noticeOf({ href: "//evil.example" })).toEqual({ noticeId: null, href: null });
  expect(noticeOf(null)).toEqual({ noticeId: null, href: null });
});

test("the switch explains why alerts are off", () => {
  expect(RESULT_MESSAGE.on).toBeNull();
  expect(RESULT_MESSAGE.denied).toMatch(/settings/);
});

test("the offline bar's time", () => {
  const now = new Date(2026, 11, 31, 15, 0);
  expect(shortTime(new Date(2026, 11, 31, 14, 5).getTime(), now)).toBe("2:05 PM");
  expect(shortTime(new Date(2026, 11, 31, 0, 30).getTime(), now)).toBe("12:30 AM");
  expect(shortTime(new Date(2026, 11, 29, 9, 0).getTime(), now)).toBe("Tue 29 Dec, 9:00 AM");
});
