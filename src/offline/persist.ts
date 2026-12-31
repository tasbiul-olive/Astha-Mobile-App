import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import type { Query } from "@tanstack/react-query";

/** How long data loaded on the phone is kept for offline use. Queries keep it as long (gcTime). */
export const KEEP_MS = 7 * 86_400_000;

/**
 * The last data each screen loaded, saved in the app's private storage so the app opens with it
 * and shows it offline. Logging out or logging in as someone else clears the query cache, and so
 * this copy (auth/store.ts calls queryClient.clear()).
 */
export const persister = createAsyncStoragePersister({ storage: AsyncStorage, key: "astha-cache", throttleTime: 1_000 });

/** Change when the shape of saved answers changes, so an old copy is thrown away. */
export const CACHE_VERSION = "phase-5-1";

/** Only answers that loaded; search results are not kept. */
export const keepQuery = (q: Query) => q.state.status === "success" && q.queryKey[0] !== "search";
