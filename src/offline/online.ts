import NetInfo from "@react-native-community/netinfo";
import { onlineManager } from "@tanstack/react-query";
import { create } from "zustand";

/** Whether the phone has a network now. Unknown counts as online, so nothing is held back by mistake. */
export const useOnline = create<{ online: boolean }>(() => ({ online: true }));

let started = false;

/**
 * Feeds the phone's network state to TanStack Query (reads pause offline and keep the saved data
 * on screen, and refetch when it comes back) and to `useOnline` for the offline bar and forms.
 */
export function watchNetwork() {
  if (started) return;
  started = true;
  onlineManager.setEventListener((setOnline) =>
    NetInfo.addEventListener((s) => {
      const online = s.isConnected !== false && s.isInternetReachable !== false;
      useOnline.setState({ online });
      setOnline(online);
    }),
  );
}

export const isOnline = () => useOnline.getState().online;
