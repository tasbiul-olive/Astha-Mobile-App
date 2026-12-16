// A bill's sums, the same way as the website's billTotals (src/lib/work-order.ts):
// discount off the lines, VAT on what is left, advance off the total.

export const num = (v: string) => {
  const n = Number(v.replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : 0;
};
const r2 = (n: number) => Math.round(n * 100) / 100;

export function billSums(lines: { quantity: number; rate: number }[], vatRate: number, advance: number, discount: number) {
  const subtotal = r2(lines.reduce((a, l) => a + r2(l.quantity * l.rate), 0));
  const less = Math.min(Math.max(0, discount), subtotal);
  const amount = r2(subtotal - less);
  const vat = r2((amount * vatRate) / 100);
  const total = r2(amount + vat);
  const adjusted = Math.min(Math.max(0, advance), total);
  return { subtotal, discount: less, amount, vat, total, adjusted, net: r2(total - adjusted) };
}
