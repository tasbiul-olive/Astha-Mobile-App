import { chequeStatusLine, daysBetween, netPreview, overdueDays, parseAmount, paymentProblem, percentOf } from "@/features/money/money-logic";
import { routeFor } from "@/lib/route-for";

const t = (k: string, v?: Record<string, string | number>) => k.replace(/\{(\w+)\}/g, (_, n: string) => String(v?.[n] ?? ""));

test("amounts accept commas and the taka sign", () => {
  expect(parseAmount("1,20,000")).toBe(120000);
  expect(parseAmount("৳ 4,500.50")).toBe(4500.5);
  expect(Number.isNaN(parseAmount("abc"))).toBe(true);
});

test("net is amount less VAT, AIT and retention", () => {
  expect(netPreview("120000", "9000", "3000", "")).toBe(108000);
  expect(netPreview("100.10", "0.05", "", "")).toBe(100.05);
  expect(netPreview("x", "", "", "")).toBeNull();
  expect(percentOf("120000", 7.5)).toBe("9000");
  expect(percentOf("", 7.5)).toBe("");
});

test("payment form checks before saving", () => {
  const ok = { workOrderId: "w1", dateISO: "2026-12-18", grossAmount: "1000", vatDeducted: "", aitDeducted: "", retentionHeld: "" };
  expect(paymentProblem(ok)).toBeNull();
  expect(paymentProblem({ ...ok, workOrderId: "" })).toMatch(/work order/);
  expect(paymentProblem({ ...ok, grossAmount: "0" })).toMatch(/amount/);
  expect(paymentProblem({ ...ok, vatDeducted: "800", aitDeducted: "300" })).toMatch(/can't be more/);
  expect(paymentProblem({ ...ok, dateISO: "18/12/2026" })).toMatch(/date/);
});

test("cheque status lines match the website", () => {
  const base = { depositedDateISO: null, clearedDateISO: null, bouncedDateISO: null };
  expect(chequeStatusLine({ ...base, status: "RECEIVED", chequeDateISO: "2026-12-18" }, "2026-12-18", t)).toEqual({ text: "Deposit today", tone: "red" });
  expect(chequeStatusLine({ ...base, status: "RECEIVED", chequeDateISO: "2026-12-15" }, "2026-12-18", t).text).toBe("3 days past its date");
  expect(chequeStatusLine({ ...base, status: "RECEIVED", chequeDateISO: "2026-12-25" }, "2026-12-18", t).text).toBe("Can deposit in 7 days");
  expect(chequeStatusLine({ ...base, status: "DEPOSITED", chequeDateISO: "2026-12-10", depositedDateISO: "2026-12-14" }, "2026-12-18", t).text).toBe("In bank 4 days, check if it cleared");
  expect(chequeStatusLine({ ...base, status: "CLEARED", chequeDateISO: "2026-12-10", clearedDateISO: "2026-12-16" }, "2026-12-18", t).text).toBe("Cleared 16 Dec 2026");
});

test("days and overdue days", () => {
  expect(daysBetween("2026-12-31", "2027-01-02")).toBe(2);
  expect(overdueDays("2026-12-01", "2026-12-18")).toBe(17);
  expect(overdueDays("2026-12-30", "2026-12-18")).toBe(0);
});

test("web addresses open the right phone screen", () => {
  expect(routeFor("/payments/new?workOrderId=w1&invoiceId=b1", false)).toEqual({ pathname: "/payments/new", params: { workOrderId: "w1", invoiceId: "b1" } });
  expect(routeFor("/payments/p9", false)).toEqual({ pathname: "/payments/[id]", params: { id: "p9" } });
  expect(routeFor("/cheques?highlight=c1", false)).toEqual({ pathname: "/money", params: { view: "cheques", highlight: "c1" } });
  expect(routeFor("/work-orders/w1", false)).toEqual({ pathname: "/jobs/[id]", params: { id: "w1" } });
  expect(routeFor("/accounts", true)).toEqual({ pathname: "/cash" });
  expect(routeFor("/accounts", false)).toBeNull();
  // Expenses open on the phone for admins since costs and reports (costs-reports.test.ts).
  expect(routeFor("/expenses/e1", false)).toBeNull();
  expect(routeFor("/bills/b1", true)).toBeNull();
});
