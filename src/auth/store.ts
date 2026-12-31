import * as Device from "expo-device";
import { Platform } from "react-native";
import { create } from "zustand";
import { endpoints, setSignedOutHandler } from "@/api";
import { queryClient } from "@/api/query";
import type { User } from "@/api/types";
import { persister } from "@/offline/persist";
import { secureTokenStore } from "./token-store";

type Status = "checking" | "signedOut" | "signedIn";

type AuthState = {
  status: Status;
  user: User | null;
  /** Reads the saved login at app start. */
  restore: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  /** The server said this phone is signed out. */
  markSignedOut: () => void;
};

export const useAuth = create<AuthState>()((set, get) => ({
  status: "checking",
  user: null,

  async restore() {
    const [user, refresh] = await Promise.all([secureTokenStore.getUser(), secureTokenStore.getRefresh()]);
    set(user && refresh ? { status: "signedIn", user } : { status: "signedOut", user: null });
  },

  async login(email, password) {
    const tokens = await endpoints.login({
      email: email.trim(),
      password,
      deviceName: Device.modelName ?? Device.deviceName ?? "Phone",
      platform: Platform.OS === "android" || Platform.OS === "ios" ? Platform.OS : "other",
    });
    await secureTokenStore.save(tokens);
    queryClient.clear();
    set({ status: "signedIn", user: tokens.user });
  },

  async logout() {
    try {
      await endpoints.logout();
    } catch {
      // Signed out on this phone either way.
    }
    await secureTokenStore.clear();
    get().markSignedOut();
  },

  markSignedOut() {
    queryClient.clear();
    // The saved copy on the phone goes at once, not at the next save (src/offline/persist.ts).
    void persister.removeClient();
    set({ status: "signedOut", user: null });
  },
}));

setSignedOutHandler(() => useAuth.getState().markSignedOut());
