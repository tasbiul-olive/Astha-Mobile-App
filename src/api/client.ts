import type { ApiErrorCode, TokenPair } from "./types";

/** An error from the API, with a message ready to show. */
export class ApiError extends Error {
  constructor(
    public readonly code: ApiErrorCode | string,
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export type TokenStore = {
  getAccess(): Promise<string | null>;
  getRefresh(): Promise<string | null>;
  save(tokens: TokenPair): Promise<void>;
  clear(): Promise<void>;
};

type Options = {
  baseUrl: string;
  tokens: TokenStore;
  /** Called when the server says this phone is signed out. */
  onSignedOut: () => void;
  fetchImpl?: typeof fetch;
};

type RequestOptions = { body?: unknown; query?: Record<string, string>; auth?: boolean; headers?: Record<string, string> };

const OFFLINE = "No connection. Check the internet and try again.";
const FAILED = "Something went wrong. Try again.";

/**
 * Talks to /api/m/v1: adds the access token, and when it has expired swaps the refresh
 * token for new ones once (shared by calls that fail together) and repeats the call.
 */
export function createApiClient({ baseUrl, tokens, onSignedOut, fetchImpl = fetch }: Options) {
  const root = `${baseUrl.replace(/\/+$/, "")}/api/m/v1/`;
  let refreshing: Promise<boolean> | null = null;

  async function send(method: string, path: string, body: unknown, query: RequestOptions["query"], token: string | null, extra?: Record<string, string>) {
    const url = new URL(path, root);
    if (query) for (const [k, v] of Object.entries(query)) url.searchParams.set(k, v);
    const headers: Record<string, string> = { Accept: "application/json", ...extra };
    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (token) headers.Authorization = `Bearer ${token}`;
    let res: Response;
    try {
      res = await fetchImpl(url.toString(), { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
    } catch {
      throw new ApiError("offline", OFFLINE);
    }
    const data: unknown = await res.json().catch(() => null);
    return { res, data };
  }

  function errorOf(status: number, data: unknown): ApiError {
    const err = (data as { error?: { code?: string; message?: string } } | null)?.error;
    return new ApiError(err?.code ?? "server_error", err?.message ?? FAILED, status);
  }

  async function refresh(): Promise<boolean> {
    refreshing ??= (async () => {
      try {
        const refreshToken = await tokens.getRefresh();
        if (!refreshToken) return false;
        const { res, data } = await send("POST", "auth/refresh", { refreshToken }, undefined, null);
        if (!res.ok) return false;
        await tokens.save(data as TokenPair);
        return true;
      } catch {
        return false;
      } finally {
        refreshing = null;
      }
    })();
    return refreshing;
  }

  async function request<T>(method: string, path: string, opts: RequestOptions = {}): Promise<T> {
    const auth = opts.auth ?? true;
    let { res, data } = await send(method, path, opts.body, opts.query, auth ? await tokens.getAccess() : null, opts.headers);
    if (res.ok) return data as T;

    let error = errorOf(res.status, data);
    if (auth && error.code === "token_expired" && (await refresh())) {
      ({ res, data } = await send(method, path, opts.body, opts.query, await tokens.getAccess(), opts.headers));
      if (res.ok) return data as T;
      error = errorOf(res.status, data);
    }
    if (auth && (error.code === "signed_out" || error.code === "token_expired")) {
      await tokens.clear();
      onSignedOut();
    }
    throw error;
  }

  return {
    get: <T>(path: string, query?: Record<string, string>) => request<T>("GET", path, { query }),
    post: <T>(path: string, body: unknown = {}, opts: { auth?: boolean; headers?: Record<string, string> } = {}) =>
      request<T>("POST", path, { body, auth: opts.auth, headers: opts.headers }),
    put: <T>(path: string, body: unknown = {}) => request<T>("PUT", path, { body }),
    patch: <T>(path: string, body: unknown = {}) => request<T>("PATCH", path, { body }),
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;

/** A message to show for any thrown value. */
export const errorMessage = (e: unknown) => (e instanceof ApiError ? e.message : FAILED);
