import * as SecureStore from "expo-secure-store";
import type { TokenStore } from "@/api/client";
import type { TokenPair, User } from "@/api/types";

// Login tokens live in the phone's Keychain (iPhone) or Keystore (Android).
const ACCESS = "astha.access";
const REFRESH = "astha.refresh";
const USER = "astha.user";

export const secureTokenStore: TokenStore & { getUser(): Promise<User | null> } = {
  getAccess: () => SecureStore.getItemAsync(ACCESS),
  getRefresh: () => SecureStore.getItemAsync(REFRESH),
  async getUser() {
    const raw = await SecureStore.getItemAsync(USER);
    try {
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  },
  async save(t: TokenPair) {
    await SecureStore.setItemAsync(ACCESS, t.accessToken);
    await SecureStore.setItemAsync(REFRESH, t.refreshToken);
    await SecureStore.setItemAsync(USER, JSON.stringify(t.user));
  },
  async clear() {
    await Promise.all([ACCESS, REFRESH, USER].map((k) => SecureStore.deleteItemAsync(k)));
  },
};
