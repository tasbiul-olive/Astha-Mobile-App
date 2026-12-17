// Copied from the web repo's src/lib/costing.ts by `npm run sync:bn`. Do not edit here: change the
// web file and run the script, so the phone works out costs exactly like the website.
// Printing job cost calculator: paper, plates, printing, lamination, binding and
// other costs give a total and a cost per piece. Pure, so it runs in the browser.

export type CostInputs = {
  quantity: string;
  /** Paper from the price list ("" = typed price). */
  paperId: string;
  /** Price of one sheet (৳), filled from the paper list or typed. */
  pricePerSheet: string;
  /** Pages or leaves in one piece (e.g. 12 for a 12-page calendar, 1 for a poster). */
  pagesPerPiece: string;
  /** How many pages fit on one printing sheet. */
  upsPerSheet: string;
  wastagePercent: string;
  colours: string;
  /** 1 = one side, 2 = both sides. */
  sides: string;
  platePerColour: string;
  /** Printing charge per 1,000 sheets, per colour per side. */
  printPer1000: string;
  /** Lamination per sheet (0 = none). */
  laminationPerSheet: string;
  bindingPerPiece: string;
  otherPerPiece: string;
  /** Delivery and any one-off cost for the whole job. */
  fixedTotal: string;
};

export const EMPTY_COST: CostInputs = {
  quantity: "",
  paperId: "",
  pricePerSheet: "",
  pagesPerPiece: "1",
  upsPerSheet: "1",
  wastagePercent: "5",
  colours: "4",
  sides: "1",
  platePerColour: "",
  printPer1000: "",
  laminationPerSheet: "",
  bindingPerPiece: "",
  otherPerPiece: "",
  fixedTotal: "",
};

const n = (v: string | undefined) => {
  const x = Number(String(v ?? "").replace(/,/g, ""));
  return Number.isFinite(x) && x > 0 ? x : 0;
};
const r2 = (v: number) => Math.round(v * 100) / 100;

export type CostResult = {
  sheets: number;
  paper: number;
  plates: number;
  printing: number;
  lamination: number;
  binding: number;
  other: number;
  total: number;
  perPiece: number;
};

export function computeCost(i: CostInputs): CostResult {
  const qty = n(i.quantity);
  const ups = n(i.upsPerSheet) || 1;
  const pages = n(i.pagesPerPiece) || 1;
  const sheets = qty ? Math.ceil(((qty * pages) / ups) * (1 + n(i.wastagePercent) / 100)) : 0;
  const plateSets = n(i.colours) * (n(i.sides) >= 2 ? 2 : 1);
  const paper = r2(sheets * n(i.pricePerSheet));
  const plates = r2(plateSets * n(i.platePerColour));
  // Presses charge per started thousand.
  const printing = r2(plateSets * Math.max(sheets ? 1 : 0, Math.ceil(sheets / 1000)) * n(i.printPer1000));
  const lamination = r2(sheets * n(i.laminationPerSheet));
  const binding = r2(qty * n(i.bindingPerPiece));
  const other = r2(qty * n(i.otherPerPiece) + n(i.fixedTotal));
  const total = r2(paper + plates + printing + lamination + binding + other);
  return { sheets, paper, plates, printing, lamination, binding, other, total, perPiece: qty ? r2(total / qty) : 0 };
}

/** Saved calculator inputs from an item, or null. */
export function costInputsOf(value: unknown): CostInputs | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  const out = { ...EMPTY_COST };
  for (const k of Object.keys(EMPTY_COST) as (keyof CostInputs)[]) if (v[k] !== undefined && v[k] !== null) out[k] = String(v[k]);
  return out;
}
