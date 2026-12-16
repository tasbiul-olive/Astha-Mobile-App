/** Taka with lakh grouping, like the web's formatBDT: 1450000 → ৳14,50,000. */
export function formatBdt(value: number, decimals = 0): string {
  const negative = value < 0;
  const [whole = "0", frac] = Math.abs(value).toFixed(decimals).split(".");
  let grouped = whole;
  if (whole.length > 3) {
    const last3 = whole.slice(-3);
    const rest = whole.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
    grouped = `${rest},${last3}`;
  }
  return `${negative ? "−" : ""}৳${grouped}${frac ? `.${frac}` : ""}`;
}

/** Short form for summary tiles: ৳18.4 L, ৳1.42 Cr. */
export function formatBdtShort(value: number): string {
  const v = Math.abs(value);
  const sign = value < 0 ? "−" : "";
  const trim = (n: number, d: number) => String(Number(n.toFixed(d)));
  if (v >= 10_000_000) return `${sign}৳${trim(v / 10_000_000, 2)} Cr`;
  if (v >= 100_000) return `${sign}৳${trim(v / 100_000, 1)} L`;
  return formatBdt(value);
}
