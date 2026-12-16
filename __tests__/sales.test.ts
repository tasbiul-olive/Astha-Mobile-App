import { computeCost, EMPTY_COST } from "@/lib/costing";
import { billSums } from "@/features/jobs/bill-sums";
import { costing, stepProblem, toInput, totals, type EditForm } from "@/features/quote-editor/state";

const form = (over: Partial<EditForm> = {}): EditForm => ({
  letterheadId: "pad1",
  clientId: "c1",
  toDesignation: "",
  toName: "Padma Textiles Ltd.",
  toAddress: "",
  subject: "Wall calendar 2027",
  dateISO: "2026-12-16",
  validityDays: "15",
  pricesExcludeVat: true,
  discount: "",
  terms: ["Delivery in 15 days", " "],
  notes: "",
  items: [
    { key: "a", title: "Wall calendar 2027", specification: "", specDoc: { type: "doc" }, productId: "p1", quantity: "5,000", unit: "Pcs", rate: "290", unitCost: "175.44", costCalc: { quantity: "5000" } },
    { key: "b", title: "Desk calendar 2027", specification: "", specDoc: null, productId: null, quantity: "1000", unit: "Pcs", rate: "160", unitCost: "105", costCalc: null },
  ],
  ...over,
});

test("quotation totals and private costing (the design's example)", () => {
  expect(totals(form()).total).toBe(1610000);
  expect(totals(form({ discount: "10000" })).total).toBe(1600000);
  const c = costing(form());
  expect(c?.cost).toBe(982200);
  expect(c?.margin).toBe(39);
  expect(costing(form({ items: [{ ...form().items[1]!, unitCost: "" }] }))).toBe(null);
});

test("what is sent to the website's saveQuotation", () => {
  const admin = toInput(form(), true);
  expect(admin.items[0]?.quantity).toBe(5000);
  expect(admin.items[0]?.unitCost).toBe(175.44);
  expect(admin.terms.length).toBe(1);
  expect(admin.items[0]?.specDoc !== undefined).toBe(true);
  expect(admin.items[1]?.specDoc === undefined).toBe(true);
  // Staff send no cost; the server keeps the admin's.
  const staff = toInput(form(), false);
  expect(staff.items[0]?.unitCost).toBe("");
  expect(staff.items[0]?.costCalc === undefined).toBe(true);
});

test("step checks", () => {
  expect(stepProblem(form({ clientId: "" }), 0)).toBe("Choose a client.");
  expect(stepProblem(form(), 0)).toBe(null);
  expect(stepProblem(form({ items: [] }), 1)).toBe("Add at least one item.");
  expect(stepProblem(form({ items: [{ ...form().items[0]!, quantity: "" }] }), 1)).toBe("Enter the quantity of every item.");
});

test("cost calculator: same formula as the website (design example)", () => {
  const r = computeCost({ ...EMPTY_COST, quantity: "5000", pagesPerPiece: "12", upsPerSheet: "1", wastagePercent: "5", colours: "4", sides: "1", pricePerSheet: "9.6", platePerColour: "1200", printPer1000: "800", bindingPerPiece: "12", fixedTotal: "6000" });
  expect(r.sheets).toBe(63000);
  expect(r.total).toBe(877200);
  expect(r.perPiece).toBe(175.44);
});

test("bill sums like the website's billTotals", () => {
  const b = billSums([{ quantity: 3000, rate: 290 }], 7.5, 435000, 0);
  expect(b.amount).toBe(870000);
  expect(b.vat).toBe(65250);
  expect(b.total).toBe(935250);
  expect(b.net).toBe(500250);
  // Advance can't take the bill below zero; discount can't exceed the lines.
  expect(billSums([{ quantity: 1, rate: 100 }], 0, 500, 0).net).toBe(0);
  expect(billSums([{ quantity: 1, rate: 100 }], 0, 0, 500).amount).toBe(0);
});
