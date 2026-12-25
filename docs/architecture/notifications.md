# Notifications & WebSocket

Reached from [ARCHITECTURE.md](ARCHITECTURE.md) when changing the notification bell/toasts, group-results export UX, thread following, or SLS WebSocket handling.

## Notification system

- Real-time notifications via WebSocket (SLS API)
- Notification bell component in top bar with unread count badge
- Dropdown panel showing forum messages, group-results export ready/failed notifications, and `items.unlocked` unlock notifications
- Toast notifications for displayable types by default (forum, export ready/failed, out-of-path `items.unlocked`) via a global store effect; display copy lives in `models/notification-display` (`notification-toast.ts` is display-only)
- `items.unlocked` payloads store item ids only. Titles are fetched in the viewer's language when the toast, panel entry, or unlock dialog is rendered; opening the bell refetches so renamed items show their current titles
- An incoming `items.unlocked` notification whose unlock source is the current item or one of its ancestors opens the existing unlock dialog and is marked as read; otherwise the usual toast is shown and the unread panel entry is kept. The in-path vs toast choice uses the route at websocket arrival. A notification already announced by the dialog is marked read and is not toasted after a later navigation. If mark-as-read fails, the notification stays unread locally so the bell can retry
- Unlocked-item titles and types are fetched with `GET /items/:id`. When that fetch succeeds, the dialog uses the returned type for the icon and `/a/` vs `/s/` link. When it fails, the row keeps a null title and omits type rather than assuming Task, so the dialog does not invent a chapter/task/skill link
- An `items.unlocked` notification reloads the left nav, because ancestor scores and newly unlocked children lag behind save-grade until background propagation finishes. It does not refresh the current item, which would remount the task
- The item page sends `displays_unlocks: true` on save-grade and still opens the unlock dialog from the response's direct unlocks
- Shared `NotificationInteractionService` (`clear$(sk)`, `activate$(notification)`) used by toast `onClick` and the bell: ready export → download + delete in parallel (consume-on-click even if download later fails); failed or expired ready → delete only; forum → open thread (thread-cleanup still deletes). If another download is already in flight, a second ready activate is a no-op (no download, no delete). Toast **X** dismisses the toast only
- Bell rows are never disabled (failed/expired remain clickable); each row has a trash button sibling of the `cdkMenuItem` (delete only, menu stays open). Hover-reveal on fine pointers; always visible on `:focus-within` and `@media (hover: none)`
- Async ZIP export is only offered when `enableNotifications` is on and `slsApiUrl` is set (retrieval is via toast or bell)
- Export-ready notifications download via SLS `download-url` (https-only, new-tab anchor); expired links are labeled in place; in-flight export-id guard prevents overlapping downloads without consuming a different ready notification
- One-shot notification deletes (`deleteNotification` / `deleteAllNotifications`) use `take(1)` on `identityToken$` so callers complete and unsubscribe
- Forum notifications automatically cleared when visiting the relevant thread
- Controlled by `enableNotifications` feature flag

## WebSocket architecture

The WebSocket connection is managed at the root store level:

- `websocket` store tracks connection state (open/closed)
- Effects in feature stores subscribe to WebSocket messages
- Forum threads subscribe/unsubscribe based on visibility
- Notifications are received via WebSocket and stored in root `notification` store

## Thread following

- Users can follow/unfollow forum threads they don't own
- Follow status fetched from SLS API when viewing a thread
- Auto-follow when posting a message to a thread
- Thread tokens (not identity tokens) required for follow operations
