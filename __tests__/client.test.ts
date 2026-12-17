import { ApiError, createApiClient, type TokenStore } from "@/api/client";
import type { TokenPair } from "@/api/types";

const user = { id: "u1", email: "a@b.c", name: "A", role: "ADMIN" as const };

function memoryTokens(access: string | null, refresh: string | null) {
  const s = { access, refresh, cleared: false };
  const store: TokenStore = {
    getAccess: async () => s.access,
    getRefresh: async () => s.refresh,
    save: async (t: TokenPair) => {
      s.access = t.accessToken;
      s.refresh = t.refreshToken;
    },
    clear: async () => {
      s.access = s.refresh = null;
      s.cleared = true;
    },
  };
  return { s, store };
}

const reply = (status: number, body: unknown) => ({ ok: status < 400, status, json: async () => body }) as unknown as Response;
const expired = () => reply(401, { error: { code: "token_expired", message: "Expired" } });

test("sends the access token", async () => {
  const { store } = memoryTokens("A1", "R1");
  const calls: { url: string; init: RequestInit }[] = [];
  const api = createApiClient({
    baseUrl: "https://x.test/",
    tokens: store,
    onSignedOut: () => {},
    fetchImpl: (async (url: string, init: RequestInit) => {
      calls.push({ url, init });
      return reply(200, { ok: true });
    }) as unknown as typeof fetch,
  });
  await api.get("today");
  expect(calls[0]?.url).toBe("https://x.test/api/m/v1/today");
  expect((calls[0]?.init.headers as Record<string, string>).Authorization).toBe("Bearer A1");
});

test("refreshes once when the access token expired, and retries", async () => {
  const { s, store } = memoryTokens("A1", "R1");
  let refreshes = 0;
  const api = createApiClient({
    baseUrl: "https://x.test",
    tokens: store,
    onSignedOut: () => {},
    fetchImpl: (async (url: string, init: RequestInit) => {
      if (url.endsWith("auth/refresh")) {
        refreshes++;
        return reply(200, { accessToken: "A2", refreshToken: "R2", expiresIn: 900, user });
      }
      const auth = (init.headers as Record<string, string>).Authorization;
      return auth === "Bearer A2" ? reply(200, { value: 1 }) : expired();
    }) as unknown as typeof fetch,
  });
  // Two calls failing together share one refresh.
  const [a, b] = await Promise.all([api.get<{ value: number }>("today"), api.get<{ value: number }>("me")]);
  expect(a.value).toBe(1);
  expect(b.value).toBe(1);
  expect(refreshes).toBe(1);
  expect(s.refresh).toBe("R2");
});

test("signed out: clears tokens and tells the app", async () => {
  const { s, store } = memoryTokens("A1", "R1");
  let signedOut = 0;
  const api = createApiClient({
    baseUrl: "https://x.test",
    tokens: store,
    onSignedOut: () => signedOut++,
    fetchImpl: (async (url: string) =>
      url.endsWith("auth/refresh") ? reply(401, { error: { code: "signed_out", message: "Signed out" } }) : expired()) as unknown as typeof fetch,
  });
  await expect(api.get("today")).rejects.toBeInstanceOf(ApiError);
  expect(s.cleared).toBe(true);
  expect(signedOut).toBe(1);
});

test("no connection gives a readable error", async () => {
  const { store } = memoryTokens("A1", "R1");
  const api = createApiClient({
    baseUrl: "https://x.test",
    tokens: store,
    onSignedOut: () => {},
    fetchImpl: (async () => {
      throw new TypeError("Network request failed");
    }) as unknown as typeof fetch,
  });
  await expect(api.get("today")).rejects.toMatchObject({ code: "offline" });
});
