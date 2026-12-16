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
