import type { LedgerRow } from "@/api/types";
import { billLabel, costProblem, dueText, expenseSub, expenseTitle, isDirty, ledgerLine, paidInAdvance, payProblem } from "@/features/costs/costs-logic";
import { barHeights, marginTone, monthName, profitShare, rateGap, reportWebPath, yearLabel } from "@/features/reports/report-logic";
import { routeFor } from "@/lib/route-for";

const t = (k: string, v?: Record<string, string | number>) => k.replace(/\{(\w+)\}/g, (_, n: string) => String(v?.[n] ?? ""));

test("an expense is named by what it was, or its category", () => {
  expect(expenseTitle({ description: "120gsm offset", category: "Paper" })).toBe("120gsm offset");
  expect(expenseTitle({ description: null, category: "Transport" })).toBe("Transport");
  expect(expenseSub({ category: "Paper", reference: "45" }, t)).toBe("Paper · bill 45");
  expect(billLabel({ dateISO: "2026-12-03", reference: null, description: null, category: "Paper" }, t)).toBe("3 Dec 2026 · Paper");
});

test("paying more than is owed shows the paid-in-advance hint", () => {
  expect(paidInAdvance("12,000", 10000)).toBe(2000);
  expect(paidInAdvance("10000", 10000)).toBe(0);
  expect(paidInAdvance("500", -200)).toBe(500);
  expect(paidInAdvance("", 100)).toBe(0);
  expect(dueText(-1500, t)).toEqual({ text: "Paid in advance ৳1,500", owing: false });
  expect(dueText(2500, t).owing).toBe(true);
});

test("cost and payment forms check before saving", () => {
  expect(costProblem({ category: "", amount: "100", dateISO: "2026-12-21" })).toBe("Choose or type a category.");
  expect(costProblem({ category: "Paper", amount: "0", dateISO: "2026-12-21" })).toBe("Enter the amount.");
  expect(costProblem({ category: "Paper", amount: "1,200", dateISO: "21-12-2026" })).toBe("Choose the date.");
  expect(costProblem({ category: "Paper", amount: "1,200", dateISO: "2026-12-21" })).toBeNull();
  expect(payProblem({ supplierId: "", expenseId: "", amount: "10", dateISO: "2026-12-21" }, false)).toBe("Choose the supplier you paid.");
  expect(payProblem({ supplierId: "", expenseId: "e1", amount: "10", dateISO: "2026-12-21" }, true)).toBeNull();
  expect(isDirty({ a: "", b: "x" }, { a: "", b: "x" })).toBe(false);
  expect(isDirty({ a: "", b: "x" }, { a: "1", b: "x" })).toBe(true);
});

test("ledger lines read as on the website", () => {
  const base: LedgerRow = { kind: "bill", dateISO: "2026-12-01", amount: 5000, balance: 5000, expenseId: "e1", category: "Paper", description: "Offset", reference: "45", jobTitle: "Annual report", method: null, paymentReference: null, forBill: null, notes: null };
  expect(ledgerLine(base, t)).toEqual({ text: "Paper · Offset", sub: "Bill 45 · Job: Annual report" });
  expect(ledgerLine({ ...base, reference: null, jobTitle: null }, t).sub).toBe("Overhead");
  const pay: LedgerRow = { ...base, kind: "payment", category: null, description: null, reference: null, jobTitle: null, method: "BANK_TRANSFER", paymentReference: "TX9", forBill: { reference: "45", description: null } };
  expect(ledgerLine(pay, t)).toEqual({ text: "Paid · Bank transfer TX9", sub: "For bill 45" });
  expect(ledgerLine({ ...pay, forBill: { reference: null, description: null } }, t).sub).toBe("For a bill");
  expect(ledgerLine({ ...pay, forBill: null, notes: "advance" }, t).sub).toBe("advance");
});

test("report helpers: margin colours, bars, months and the website link", () => {
  expect([marginTone(null), marginTone(-2), marginTone(9.9), marginTone(10)]).toEqual(["grey", "red", "amber", "green"]);
  expect(barHeights([{ sales: 100, expenses: 50 }, { sales: 0, expenses: 0.1 }], 120)).toEqual([
    { sales: 120, expenses: 60 },
    { sales: 0, expenses: 2 },
  ]);
  expect(monthName("2027-03", t)).toBe("March 2027");
  expect(monthName("2026-07", t, true)).toBe("Jul");
  expect(profitShare(25, 200)).toBe(12.5);
  expect(profitShare(5, 0)).toBeNull();
  expect(yearLabel(2025, true)).toBe("2025–26");
  expect(reportWebPath(2025, true)).toBe("/reports?year=2025&fy=1");
  expect(reportWebPath(2026, false)).toBe("/reports?year=2026");
  expect(rateGap(110, 100)).toBe(10);
  expect(rateGap(null, 100)).toBeNull();
});

test("cost, supplier and report links open on the phone for admins only", () => {
  expect(routeFor("/expenses", true)).toEqual({ pathname: "/money", params: { view: "costs" } });
  expect(routeFor("/expenses/pay?supplierId=s1&expenseId=e1", true)).toEqual({ pathname: "/expenses/pay", params: { supplierId: "s1", expenseId: "e1" } });
  expect(routeFor("/expenses/new?workOrderId=w1", true)).toEqual({ pathname: "/expenses/new", params: { workOrderId: "w1" } });
  expect(routeFor("/expenses/e9", true)).toEqual({ pathname: "/expenses/[id]", params: { id: "e9" } });
  expect(routeFor("/suppliers", true)).toEqual({ pathname: "/suppliers" });
  expect(routeFor("/suppliers/new", true)).toEqual({ pathname: "/suppliers/new" });
  expect(routeFor("/suppliers/s1", true)).toEqual({ pathname: "/suppliers/[id]", params: { id: "s1" } });
  expect(routeFor("/reports?year=2025&fy=1", true)).toEqual({ pathname: "/reports", params: { year: "2025", fy: "1" } });
  expect(routeFor("/suppliers/s1/edit", true)).toBeNull();
  expect(routeFor("/advances", true)).toBeNull();
  for (const href of ["/expenses", "/expenses/pay?expenseId=e1", "/suppliers/s1", "/reports"]) expect(routeFor(href, false)).toBeNull();
});
