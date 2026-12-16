import { secureTokenStore } from "@/auth/token-store";
import { createApiClient } from "./client";
import type { Me, NoticesPage, SearchResult, Today, TokenPair } from "./types";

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
  setPushToken: (pushToken: string) => api.patch<{ ok: true }>("devices/current", { pushToken }),
};
