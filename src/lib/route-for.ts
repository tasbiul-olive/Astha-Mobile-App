// Which phone screen a web address opens, if any. Pure, so it can be tested.

export type PhoneRoute = { pathname: string; params?: Record<string, string> };

const pick = (search: URLSearchParams, keys: string[]) =>
  Object.fromEntries(keys.map((k) => [k, search.get(k) ?? ""]).filter(([, v]) => v)) as Record<string, string>;

/** The phone screen for a web address, or null to open the website. Cash and bank, costs, suppliers and reports only for admins. */
export function routeFor(href: string, isAdmin: boolean): PhoneRoute | null {
  const [pathPart = "", queryPart = ""] = href.split("#")[0]!.split("?");
  const path = pathPart.replace(/\/+$/, "") || "/";
  const search = new URLSearchParams(queryPart);

  const m = path.match(/^\/(quotations|work-orders)\/([^/]+)$/);
  if (m && m[2] !== "new") return m[1] === "quotations" ? { pathname: "/quotations/[id]", params: { id: m[2]! } } : { pathname: "/jobs/[id]", params: { id: m[2]! } };

  if (path === "/payments/new") return { pathname: "/payments/new", params: pick(search, ["workOrderId", "invoiceId", "type", "chequeId"]) };
  const p = path.match(/^\/payments\/([^/]+)$/);
  if (p) return { pathname: "/payments/[id]", params: { id: p[1]! } };
  if (path === "/payments") return { pathname: "/money", params: { view: "payments" } };
  if (path === "/cheques") return { pathname: "/money", params: { view: "cheques", ...pick(search, ["highlight", "tab"]) } };
  if (path === "/accounts" && isAdmin) return { pathname: "/cash" };

  // Costs, suppliers and reports are admin pages on the website; staff keep the website link.
  if (!isAdmin) return null;
  if (path === "/expenses") return { pathname: "/money", params: { view: "costs" } };
  if (path === "/expenses/new") return { pathname: "/expenses/new", params: pick(search, ["workOrderId", "supplierId"]) };
  if (path === "/expenses/pay") return { pathname: "/expenses/pay", params: pick(search, ["supplierId", "expenseId"]) };
  const e = path.match(/^\/expenses\/([^/]+)$/);
  if (e) return { pathname: "/expenses/[id]", params: { id: e[1]! } };
  if (path === "/suppliers") return { pathname: "/suppliers" };
  if (path === "/suppliers/new") return { pathname: "/suppliers/new" };
  const sp = path.match(/^\/suppliers\/([^/]+)$/);
  if (sp) return { pathname: "/suppliers/[id]", params: { id: sp[1]! } };
  if (path === "/reports") return { pathname: "/reports", params: pick(search, ["year", "fy"]) };
  return null;
}
