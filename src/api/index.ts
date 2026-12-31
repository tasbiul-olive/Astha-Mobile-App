import { secureTokenStore } from "@/auth/token-store";
import { createApiClient } from "./client";
import type {
  BillDraft,
  BillDue,
  CashBook,
  ChequeInput,
  ChequeList,
  ChequeOptions,
  ChequeStatus,
  ChequeTab,
  CostsSummary,
  ExpenseDetail,
  ExpenseInput,
  ExpenseList,
  ExpenseOptions,
  MoneySummary,
  PayDraft,
  PayOptions,
  SupplierDetail,
  SupplierList,
  YearReport,
  PaymentDetail,
  PaymentDraft,
  PaymentList,
  PaymentOptions,
  ChallanDraft,
  ClientQuoteGroup,
  JobDetail,
  JobFilter,
  JobList,
  JobStep,
  LostReason,
  Me,
  NoticesPage,
  Paper,
  Product,
  QuoteCounts,
  QuoteDetail,
  QuoteFilter,
  QuoteInput,
  QuoteList,
  QuoteOptions,
  QuotationStatus,
  SearchResult,
  SendInfo,
  Today,
  TokenPair,
} from "./types";

/** Address of the web app, from .env (EXPO_PUBLIC_API_URL). */
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://10.0.2.2:3000";

let signedOutHandler = () => {};
/** The auth store registers itself here, so a signed-out answer returns to the login screen. */
export const setSignedOutHandler = (fn: () => void) => {
  signedOutHandler = fn;
};

export const api = createApiClient({
  baseUrl: API_URL,
  tokens: secureTokenStore,
  onSignedOut: () => signedOutHandler(),
});

/** One typed function per call, so screens never build URLs. */
export const endpoints = {
  login: (body: { email: string; password: string; deviceName: string; platform: string }) =>
    api.post<TokenPair>("auth/login", body, { auth: false }),
  logout: () => api.post<{ ok: true }>("auth/logout"),
  me: () => api.get<Me>("me"),
  today: () => api.get<Today>("today"),
  notifications: (before?: string) => api.get<NoticesPage>("notifications", before ? { before } : undefined),
  markRead: (ids?: string[]) => api.post<{ marked: number }>("notifications/read", ids ? { ids } : {}),
  search: (q: string) => api.get<SearchResult>("search", { q }),
  /** This phone's push token ("" turns alerts off) and the language its alerts are written in. */
  setDevice: (body: { pushToken: string; language: "en" | "bn" }) => api.patch<{ ok: true }>("devices/current", body),

  // Quotations
  quotesByClient: (status: QuoteFilter) => api.get<{ counts: QuoteCounts; clients: ClientQuoteGroup[] }>("quotations/by-client", { status }),
  quotes: (p: { status: QuoteFilter; clientId?: string; q?: string; before?: string }) =>
    api.get<QuoteList>("quotations", clean({ status: p.status, clientId: p.clientId, q: p.q, before: p.before })),
  quote: (id: string) => api.get<QuoteDetail>(`quotations/${id}`),
  quoteOptions: () => api.get<QuoteOptions>("quotations/options"),
  createQuote: (input: QuoteInput) => api.post<{ id: string }>("quotations", input),
  updateQuote: (id: string, input: QuoteInput) => api.put<{ id: string }>(`quotations/${id}`, input),
  setQuoteStatus: (id: string, status: QuotationStatus, lost?: { reason: LostReason; note?: string; competitorName?: string; competitorRate?: string }) =>
    api.post<{ workOrderId?: string; note?: string }>(`quotations/${id}/status`, { status, lost }),
  decideApproval: (id: string, approve: boolean, note: string) => api.post<{ note?: string }>(`quotations/${id}/approval`, { approve, note }),
  copyQuote: (id: string, mode: "nextYear" | "revision") => api.post<{ id: string }>(`quotations/${id}/copy`, { mode }),
  sendQuote: (id: string) => api.post<SendInfo>(`quotations/${id}/send`),
  emailQuote: (id: string, body: { to: string; subject: string; message: string }) => api.post<{ ok: true }>(`quotations/${id}/email`, body),
  products: (q?: string) => api.get<{ categories: string[]; products: Product[] }>("products", clean({ q })),
  paperPrices: () => api.get<{ papers: Paper[] }>("paper-prices"),

  // Jobs
  jobs: (status: JobFilter, q?: string) => api.get<JobList>("work-orders", clean({ status, q })),
  job: (id: string) => api.get<JobDetail>(`work-orders/${id}`),
  saveSteps: (id: string, steps: JobStep[]) => api.put<{ ok: true }>(`work-orders/${id}/steps`, { steps }),
  setJobStatus: (id: string, status: "RUNNING" | "CLOSED" | "CANCELLED") => api.post<{ ok: true }>(`work-orders/${id}/status`, { status }),
  challanDraft: (workOrderId: string) => api.get<ChallanDraft>(`work-orders/${workOrderId}/challan-draft`),
  saveChallan: (body: unknown) => api.post<{ id: string }>("challans", body),
  billDraft: (workOrderId: string) => api.get<BillDraft>(`work-orders/${workOrderId}/bill-draft`),
  saveBill: (body: unknown) => api.post<{ id: string }>("bills", body),
  setBillStatus: (id: string, status: "DRAFT" | "SENT" | "CANCELLED") => api.post<{ ok: true }>(`bills/${id}/status`, { status }),
  sendBill: (id: string) => api.post<SendInfo>(`bills/${id}/send`),

  // Money. Creates carry a request key made once per form, so a repeat saves only once.
  money: () => api.get<MoneySummary>("money"),
  payments: (p: { type?: string; q?: string; before?: string }) => api.get<PaymentList>("payments", clean({ type: p.type, q: p.q, before: p.before })),
  payment: (id: string) => api.get<PaymentDetail>(`payments/${id}`),
  paymentOptions: (p: { workOrderId?: string; invoiceId?: string; type?: string; chequeId?: string }) => api.get<PaymentOptions>("payments/options", clean(p)),
  savePayment: (body: PaymentDraft, requestKey: string) =>
    api.post<{ id: string; workOrderId: string }>("payments", body, { headers: { "Idempotency-Key": requestKey } }),
  billsDue: () => api.get<{ items: BillDue[] }>("bills/due"),
  cheques: (tab: ChequeTab, highlight?: string) => api.get<ChequeList>("cheques", clean({ tab, highlight })),
  chequeOptions: () => api.get<ChequeOptions>("cheques/options"),
  saveCheque: (body: ChequeInput, requestKey: string) => api.post<{ id: string }>("cheques", body, { headers: { "Idempotency-Key": requestKey } }),
  setChequeStatus: (id: string, status: ChequeStatus, dateISO: string) => api.post<{ ok: true }>(`cheques/${id}/status`, { status, dateISO }),
  accounts: () => api.get<CashBook>("accounts"),

  // Costs, suppliers and reports (admins only). Creates carry a request key, as above.
  costs: () => api.get<CostsSummary>("costs"),
  expenses: (p: { kind?: string; unpaid?: string; q?: string; before?: string }) => api.get<ExpenseList>("expenses", clean(p)),
  expense: (id: string) => api.get<ExpenseDetail>(`expenses/${id}`),
  expenseOptions: (p: { workOrderId?: string; supplierId?: string }) => api.get<ExpenseOptions>("expenses/options", clean(p)),
  saveExpense: (body: ExpenseInput, requestKey: string) =>
    api.post<{ id: string; workOrderId: string | null }>("expenses", body, { headers: { "Idempotency-Key": requestKey } }),
  payOptions: (p: { supplierId?: string; expenseId?: string }) => api.get<PayOptions>("expenses/pay-options", clean(p)),
  paySupplier: (body: PayDraft, requestKey: string) =>
    api.post<{ supplierId: string | null; expenseId: string | null }>("expenses/pay", body, { headers: { "Idempotency-Key": requestKey } }),
  suppliers: (q?: string) => api.get<SupplierList>("suppliers", clean({ q })),
  supplier: (id: string) => api.get<SupplierDetail>(`suppliers/${id}`),
  saveSupplier: (body: { name: string; category: string; phone: string }, requestKey: string) =>
    api.post<{ id: string; name: string; category: string | null }>("suppliers", body, { headers: { "Idempotency-Key": requestKey } }),
  report: (year?: number, fiscal?: boolean) => api.get<YearReport>("reports", clean({ year: year ? String(year) : undefined, fy: fiscal ? "1" : undefined })),
};

/** Leaves out empty query values. */
function clean(q: Record<string, string | undefined>): Record<string, string> {
  return Object.fromEntries(Object.entries(q).filter((e): e is [string, string] => !!e[1]));
}
