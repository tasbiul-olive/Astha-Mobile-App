// Shapes of the mobile API's answers (web repo: docs/MOBILE_API.md, src/app/api/m/v1).
// Keep in step with the server when either side changes.

export type Role = "ADMIN" | "STAFF";

export type User = { id: string; email: string; name: string; role: Role };

export type TokenPair = {
  accessToken: string;
  refreshToken: string;
  /** Seconds the access token lasts. */
  expiresIn: number;
  user: User;
};

export type Me = { user: User; company: string | null; unreadNotifications: number };

export type TodayItem = {
  key: string;
  title: string;
  detail: string;
  amount?: number;
  when?: { days: number; label: "late" | "today" | "soon" };
  /** Web path of the record, e.g. /quotations/abc. */
  href: string;
  /** Button label, e.g. Review, Deposit. */
  action: string;
};

export type TodaySectionKey =
  | "approvals"
  | "followUps"
  | "cheques"
  | "deliveries"
  | "overdueBills"
  | "expiring"
  | "advances"
  | "supplierBills"
  | "overLimit";

export type TodaySection = { key: TodaySectionKey; title: string; items: TodayItem[] };

export type Today = {
  date: string;
  summary: {
    toCollect: number;
    chequesInHand: { amount: number; count: number };
    /** null for staff: the server leaves it out. */
    inAccounts: number | null;
  };
  sections: TodaySection[];
  needsYou: number;
};

export type Notice = {
  id: string;
  kind: string;
  title: string;
  body: string | null;
  href: string | null;
  createdAt: string;
  read: boolean;
};

export type NoticesPage = { unread: number; items: Notice[]; nextBefore: string | null };

export type SearchHitType = "client" | "quotation" | "workOrder" | "bill" | "payment" | "cheque" | "supplier" | "product" | "letter";
export type SearchHit = { type: SearchHitType; id: string; href: string; title: string; detail: string; amount?: number };
export type SearchResult = { q: string; groups: { title: string; hits: SearchHit[] }[] };

/** Error codes the server sends; see docs/MOBILE_API.md. "offline" is made by the app. */
export type ApiErrorCode =
  | "bad_request"
  | "missing_fields"
  | "wrong_login"
  | "access_removed"
  | "must_change_password"
  | "token_expired"
  | "signed_out"
  | "admin_only"
  | "server_error"
  | "offline";

// ─── Quotations (phase 2) ───────────────────────────────────────────

export type QuotationStatus = "DRAFT" | "SUBMITTED" | "WON" | "LOST";
export type QuoteFilter = "ALL" | "DRAFT" | "SUBMITTED" | "WAITING" | "WON" | "LOST";
export type DisplayStatus = QuotationStatus | "EXPIRED";

export type QuoteCounts = Record<QuoteFilter, number>;

export type ClientQuoteGroup = {
  clientId: string;
  clientName: string;
  count: number;
  won: number;
  sent: number;
  waiting: number;
  expiring: number;
  total: number;
  latestISO: string;
};

export type QuoteListItem = {
  id: string;
  number: string;
  revision: number;
  subject: string;
  clientId: string;
  clientName: string;
  dateISO: string;
  validUntilISO: string;
  status: QuotationStatus;
  displayStatus: DisplayStatus;
  waitingApproval: boolean;
  total: number;
};

export type QuoteList = {
  client: { id: string; name: string; phone: string | null; contactName: string | null; winRate: number | null } | null;
  items: QuoteListItem[];
  nextBefore: string | null;
};

export type QuoteItem = {
  id?: string;
  title: string;
  specification: string;
  /** Formatted specification from the website: sent back unchanged keeps its formatting. */
  specDoc: unknown;
  quantity: number;
  unit: string;
  rate: number;
  amount?: number;
  productId: string | null;
  /** Admins only. */
  unitCost?: number | null;
  costCalc?: unknown;
};

export type QuoteDetail = {
  id: string;
  number: string;
  revision: number;
  isLatest: boolean;
  revisions: number;
  letterhead: { id: string; name: string };
  client: { id: string; name: string; phone: string | null; email: string | null; contactName: string | null };
  toDesignation: string;
  toName: string;
  toAddress: string;
  subject: string;
  dateISO: string;
  validityDays: number;
  validUntilISO: string;
  daysLeft: number;
  status: QuotationStatus;
  displayStatus: DisplayStatus;
  pricesExcludeVat: boolean;
  terms: string[];
  notes: string;
  subtotal: number;
  discount: number;
  total: number;
  items: QuoteItem[];
  costing: { cost: number | null; profit: number | null; marginPercent: number | null } | null;
  approval: { status: "PENDING" | "APPROVED" | "REJECTED" | null; note: string | null; requestedBy: string | null; limit: number | null; needed: boolean };
  lost: { reason: string | null; label: string; note: string | null; competitorName: string | null; competitorRate: number | null } | null;
  workOrder: { id: string; number: string } | null;
  createdBy: string | null;
};

export type ClientOption = { id: string; name: string; designation: string; address: string; phone: string };

export type QuoteOptions = {
  pads: { id: string; key: string; name: string }[];
  clients: ClientOption[];
  defaults: { dateISO: string; validityDays: number; terms: string[]; pricesExcludeVat: boolean };
};

/** What the website's saveQuotation takes. */
export type QuoteInput = {
  letterheadId: string;
  clientId: string;
  toDesignation: string;
  toName: string;
  toAddress: string;
  subject: string;
  dateISO: string;
  validityDays: number;
  pricesExcludeVat: boolean;
  discount: number;
  terms: string[];
  notes: string;
  items: {
    title: string;
    specification: string;
    specDoc?: unknown;
    productId: string | null;
    costCalc?: unknown;
    quantity: number;
    unit: string;
    rate: number;
    unitCost: number | "";
  }[];
};

export type Product = {
  id: string;
  name: string;
  category: string | null;
  unit: string;
  rate: number | null;
  specification: string;
  specDoc: unknown;
  winRate: number | null;
  unitCost?: number | null;
};

export type Paper = { id: string; label: string; pricePerSheet: number };

export type LostReason = "PRICE" | "DELIVERY" | "QUALITY" | "NO_REPLY" | "OTHER_SUPPLIER" | "OTHER";

export type SendInfo = {
  link: string;
  phone: string;
  email: string;
  emailSubject: string;
  message: string;
  canEmail: boolean;
  fileName: string;
  shareDays: number;
};

// ─── Jobs (phase 3) ─────────────────────────────────────────────────

export type WorkOrderStatus = "RUNNING" | "DELIVERED" | "BILLED" | "CLOSED" | "CANCELLED";
export type JobFilter = "RUNNING" | "DELIVERED" | "BILLED" | "CLOSED" | "ALL";
export type Deadline = { dateISO: string; days: number; label: "late" | "today" | "soon" } | null;

export type JobListItem = {
  id: string;
  number: string;
  title: string;
  clientName: string;
  woNumber: string | null;
  status: WorkOrderStatus;
  value: number;
  deadline: Deadline;
  steps: { done: number; total: number; current: string | null };
  challans: number;
  bills: number;
};

export type JobList = { counts: Record<"RUNNING" | "DELIVERED" | "BILLED" | "CLOSED", number>; items: JobListItem[] };

export type JobStep = { name: string; doneISO: string | null };

export type JobDetail = {
  id: string;
  number: string;
  title: string;
  client: { id: string; name: string };
  quotation: { id: string; number: string; revision: number } | null;
  woNumber: string | null;
  woDateISO: string | null;
  status: WorkOrderStatus;
  stage: string;
  stageLabel: string;
  deadline: Deadline;
  steps: JobStep[];
  money: { orderValue: number; advanceReceived: number; billedTotal: number; received: number; due: number; unbilled: number };
  costs: { actual: number; planned: number | null } | null;
  items: { id: string; title: string; unit: string; rate: number; ordered: number; delivered: number; billed: number }[];
  challans: { id: string; challanNo: string; dateISO: string; lines: number }[];
  bills: { id: string; invoiceNo: string; dateISO: string; status: "DRAFT" | "SENT" | "CANCELLED"; netPayable: number; balance: number | null }[];
};

type DraftHead = { workOrder: { id: string; number: string; title: string; clientName: string; woNumber: string | null }; dateISO: string; subject: string };

export type ChallanDraft = DraftHead & {
  items: { workOrderItemId: string; title: string; specification: string; specDoc: unknown; unit: string; ordered: number; deliveredBefore: number; quantity: number }[];
};

export type BillDraft = DraftHead & {
  challansUsed: boolean;
  vatRate: number;
  advanceAvailable: number;
  advanceAdjusted: number;
  discountAvailable: number;
  discount: number;
  items: { workOrderItemId: string; title: string; specification: string; specDoc: unknown; unit: string; rate: number; ordered: number; delivered: number; billedBefore: number; quantity: number }[];
};

// ─── Money (phase 4) ────────────────────────────────────────────────
// Copied by hand from the web's mobile API (src/lib/mobile/money.ts); keep them in step.

export type PaymentType = "ADVANCE" | "BILL" | "SECURITY_RETURN";
export type PaymentMethod = "BANK_TRANSFER" | "CHEQUE" | "CASH" | "MOBILE_BANKING";
export type ChequeStatus = "RECEIVED" | "DEPOSITED" | "CLEARED" | "BOUNCED" | "RETURNED";
export type ChequeTab = "WAITING" | "DEPOSITED" | "CLEARED" | "BOUNCED" | "ALL";

export type MoneySummary = {
  monthStartISO: string;
  receivedThisMonth: number;
  toCollect: number;
  overdueBills: number;
  chequesInHand: { amount: number; count: number };
  /** Next 30 days. Admins only; null for staff. */
  outlook: { moneyIn: number; moneyOut: number } | null;
};

export type PaymentRow = {
  id: string;
  dateISO: string;
  type: PaymentType;
  method: PaymentMethod;
  reference: string | null;
  client: { id: string; name: string };
  workOrder: { id: string; number: string; title: string; woNumber: string | null } | null;
  invoice: { id: string; invoiceNo: string } | null;
  grossAmount: number;
  vatDeducted: number;
  aitDeducted: number;
  retentionHeld: number;
  netReceived: number;
};

export type PaymentList = { items: PaymentRow[]; nextBefore: string | null };

export type PaymentDetail = PaymentRow & {
  bankAccount: string | null;
  notes: string | null;
  account: { id: string; name: string } | null;
  createdBy: string | null;
  chequeId: string | null;
  fromAdvanceRequest: boolean;
};

/** The Record payment form, as the website fills it. Amounts are text, as typed. */
export type PaymentDraft = {
  workOrderId: string;
  invoiceId: string;
  type: PaymentType;
  dateISO: string;
  method: PaymentMethod;
  reference: string;
  bankAccount: string;
  accountId: string;
  chequeId?: string;
  grossAmount: string;
  vatDeducted: string;
  aitDeducted: string;
  retentionHeld: string;
  notes: string;
};

export type PaymentBillOption = { id: string; invoiceNo: string; netPayable: number; balance: number };
export type PaymentWorkOrderOption = { id: string; label: string; due: number; bills: PaymentBillOption[] };
export type PaymentOptions = { workOrders: PaymentWorkOrderOption[]; accounts: { id: string; name: string }[]; draft: PaymentDraft };

export type BillDue = {
  id: string;
  invoiceNo: string;
  workOrderId: string;
  clientId: string;
  client: string;
  job: string;
  dateISO: string;
  dueISO: string | null;
  overdueFromISO: string;
  overdue: boolean;
  balance: number;
};

export type ChequeRow = {
  id: string;
  status: ChequeStatus;
  bank: string;
  chequeNo: string;
  amount: number;
  chequeDateISO: string;
  receivedDateISO: string;
  depositedDateISO: string | null;
  clearedDateISO: string | null;
  bouncedDateISO: string | null;
  client: { id: string; name: string };
  workOrder: { id: string; number: string; title: string } | null;
  paymentId: string | null;
  notes: string | null;
  /** The moves this user may make, worked out by the server. */
  next: ChequeStatus[];
};

export type ChequeList = { tab: ChequeTab; counts: Record<ChequeTab, number>; inHand: { amount: number; count: number }; items: ChequeRow[] };
export type ChequeOptions = { clients: { id: string; name: string }[]; jobs: { id: string; clientId: string; label: string }[] };
export type ChequeInput = { clientId: string; workOrderId: string; chequeNo: string; bank: string; amount: string; chequeISO: string; receivedISO: string; notes: string };

export type CashBook = {
  total: number;
  accounts: { id: string; name: string; kind: "CASH" | "BANK" | "MOBILE"; balance: number }[];
  forecast: { label: string; moneyIn: number; moneyOut: number; balanceAfter: number }[];
  inHand: { cheques: number; count: number };
};
