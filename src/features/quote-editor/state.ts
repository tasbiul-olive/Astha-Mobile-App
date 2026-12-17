import type { ClientOption, Product, QuoteDetail, QuoteInput } from "@/api/types";

/** One item while editing: numbers stay text until saved, as people type them. */
export type EditItem = {
  key: string;
  title: string;
  specification: string;
  /** The website's formatted specification; dropped once the text is changed here. */
  specDoc: unknown;
  productId: string | null;
  quantity: string;
  unit: string;
  rate: string;
  unitCost: string;
  costCalc: unknown;
};

export type EditForm = {
  letterheadId: string;
  clientId: string;
  toDesignation: string;
  toName: string;
  toAddress: string;
  subject: string;
  dateISO: string;
  validityDays: string;
  pricesExcludeVat: boolean;
  discount: string;
  terms: string[];
  notes: string;
  items: EditItem[];
};

let seq = 0;
export const newKey = () => `i${Date.now().toString(36)}${(seq++).toString(36)}`;

export const toNumber = (v: string) => {
  const n = Number(v.replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : 0;
};

const str = (n: number | null | undefined) => (n === null || n === undefined ? "" : String(n));

export const blankItem = (): EditItem => ({ key: newKey(), title: "", specification: "", specDoc: null, productId: null, quantity: "", unit: "Pcs", rate: "", unitCost: "", costCalc: null });

export const itemFromProduct = (p: Product): EditItem => ({
  key: newKey(),
  title: p.name,
  specification: p.specification,
  specDoc: p.specDoc,
  productId: p.id,
  quantity: "",
  unit: p.unit,
  rate: str(p.rate),
  unitCost: str(p.unitCost),
  costCalc: null,
});

export function formFromQuote(q: QuoteDetail): EditForm {
  return {
    letterheadId: q.letterhead.id,
    clientId: q.client.id,
    toDesignation: q.toDesignation,
    toName: q.toName,
    toAddress: q.toAddress,
    subject: q.subject,
    dateISO: q.dateISO,
    validityDays: String(q.validityDays),
    pricesExcludeVat: q.pricesExcludeVat,
    discount: q.discount ? String(q.discount) : "",
    terms: q.terms,
    notes: q.notes,
    items: q.items.map((it) => ({
      key: newKey(),
      title: it.title,
      specification: it.specification,
      specDoc: it.specDoc,
      productId: it.productId,
      quantity: str(it.quantity),
      unit: it.unit,
      rate: str(it.rate),
      unitCost: str(it.unitCost),
      costCalc: it.costCalc ?? null,
    })),
  };
}

export function withClient(form: EditForm, c: ClientOption): EditForm {
  return { ...form, clientId: c.id, toName: c.name, toDesignation: c.designation, toAddress: c.address };
}

export const lineAmount = (it: EditItem) => Math.round(toNumber(it.quantity) * toNumber(it.rate) * 100) / 100;

export function totals(form: EditForm) {
  const subtotal = Math.round(form.items.reduce((a, it) => a + lineAmount(it), 0) * 100) / 100;
  const discount = toNumber(form.discount);
  return { subtotal, discount, total: Math.round((subtotal - discount) * 100) / 100 };
}

/** Private cost and margin, for admins. Null when an item has no cost. */
export function costing(form: EditForm) {
  if (!form.items.length || form.items.some((it) => it.unitCost.trim() === "")) return null;
  const cost = Math.round(form.items.reduce((a, it) => a + toNumber(it.unitCost) * toNumber(it.quantity), 0) * 100) / 100;
  const { total } = totals(form);
  return { cost, profit: total - cost, margin: total ? Math.round(((total - cost) / total) * 100) : 0 };
}

/** What the website's saveQuotation takes. Staff send no costs: the server keeps the admin's. */
export function toInput(form: EditForm, isAdmin: boolean): QuoteInput {
  return {
    letterheadId: form.letterheadId,
    clientId: form.clientId,
    toDesignation: form.toDesignation.trim(),
    toName: form.toName.trim(),
    toAddress: form.toAddress.trim(),
    subject: form.subject.trim(),
    dateISO: form.dateISO,
    validityDays: Math.max(0, Math.round(toNumber(form.validityDays))),
    pricesExcludeVat: form.pricesExcludeVat,
    discount: toNumber(form.discount),
    terms: form.terms.map((t) => t.trim()).filter(Boolean),
    notes: form.notes,
    items: form.items.map((it) => ({
      title: it.title.trim(),
      specification: it.specification,
      ...(it.specDoc ? { specDoc: it.specDoc } : {}),
      productId: it.productId,
      ...(isAdmin && it.costCalc ? { costCalc: it.costCalc } : {}),
      quantity: toNumber(it.quantity),
      unit: it.unit.trim() || "Pcs",
      rate: toNumber(it.rate),
      unitCost: isAdmin && it.unitCost.trim() !== "" ? toNumber(it.unitCost) : "",
    })),
  };
}

/** What still blocks a step, in words, or null. */
export function stepProblem(form: EditForm, step: number): string | null {
  if (step === 0) {
    if (!form.letterheadId) return "Choose a pad.";
    if (!form.clientId) return "Choose a client.";
    if (!form.toName.trim()) return "The client name to print is required.";
    if (!form.subject.trim()) return "Subject is required.";
  }
  if (step === 1) {
    if (!form.items.length) return "Add at least one item.";
    if (form.items.some((it) => !it.title.trim())) return "Every item needs a title.";
    if (form.items.some((it) => toNumber(it.quantity) <= 0)) return "Enter the quantity of every item.";
  }
  return null;
}
