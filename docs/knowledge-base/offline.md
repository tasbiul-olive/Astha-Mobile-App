# Offline (mobile)

Status: 2026-12-31 (phase 5). Decision M-ADR-006.

## Saved data

- TanStack Query's cache is saved in AsyncStorage (`src/offline/persist.ts`, key `astha-cache`) by
  `PersistQueryClientProvider` in `app/_layout.tsx`, kept 7 days (`gcTime` and `maxAge`). Search
  results are not saved. Change `CACHE_VERSION` when answer shapes change.
- `src/offline/online.ts` feeds NetInfo to `onlineManager`: offline, reads pause and the last data
  stays on screen; they refetch when the network is back. `Loading` says "This hasn't been loaded
  on this phone yet" instead of spinning offline.
- `OfflineBar` (`src/ui/index.tsx`) is at the top of the tabs, the bell, the four forms and Waiting
  to send.
- Logging out, or logging in as someone else, calls `queryClient.clear()`, which empties the saved
  copy too.
- Saves (`useMutation`) use `networkMode: "always"` (`src/api/query.ts`): offline they fail at once
  with "No connection" rather than waiting silently.

## Outbox

| Piece | File |
| --- | --- |
| Rules (order, waits, outcomes), tested | `src/offline/outbox-logic.ts`, `__tests__/outbox.test.ts` |
| Store (zustand, AsyncStorage key `astha-outbox`) | `src/offline/outbox.ts` |
| Sending: one at a time, oldest first, the form's own Idempotency-Key; on the network coming back, the app coming to the front, login and a timer | `src/offline/sender.ts` |
| Asking "No network. Save it to send later?" | `src/offline/save-later.ts` |
| Forms opening offline (saved options, or the general ones filled with the forms' own pick rules; date moved to today) | `src/offline/offline-form.ts`, `offline-options.ts` |
| Waiting to send, Today's line, More's row | `src/features/outbox/*`, `app/outbox.tsx` |

Forms that save offline: Record payment, Add cheque, Add a cost, Pay a supplier. A refused item
("Couldn't send", with the server's message) opens in its form with `?outboxId=`; saving it
online removes it. Waiting items can only be deleted (editing one could race its send).
Errors: `offline`, `server_error`, `token_expired` → try again after 30 s, 2 min, 10 min, then
every 30 min (and at once when the network comes back); `signed_out` and the like → stop, keep;
anything else → refused.

Items belong to the user who saved them. Logging out with items waiting asks first and deletes
them; a phone signed out by the server keeps them for the same user's next login.

The general (no-parameter) options of the four forms are loaded in the background when the Money
tab opens (`usePrefetchFormOptions`, at most every 10 minutes).
