# Feedback components (web)

| File | What it does |
|---|---|
| `empty-state.tsx` | `<EmptyState icon title description action>` no-data placeholder |
| `error-state.tsx` | `<ErrorState onRetry>` error placeholder with a retry action (no dedicated upstream primitive — composes the `empty`/`alert` pattern) |
| `offline-banner.tsx` | `useOnlineStatus()` hook (`navigator.onLine` + `online`/`offline` events) + `<OfflineBanner>`, renders nothing while online |
| `notification-center/` | `<NotificationCenter items onMarkAllRead onItemClick itemActions>`: read/unread, grouped by day (`groupByDay()`, pure + tested), no data fetching |

`inline-alert` was not built — `@/components/ui/alert` (shadcn) is sufficient for one-line
inline alerts; only compose a wrapper if a product needs one and document the difference instead
of duplicating.

## Dependencies
- `lucide-react` (ISC) — `WifiOff`, `TriangleAlert`, `RotateCw`, `Circle`
- `@/components/ui/button` — shadcn Base UI primitive

## RTL notes
`NotificationCenter`'s unread indicator/icon sit before the content using flex order (mirrors
naturally); the read-state left padding uses `ms-4` (margin-inline-start) so it doesn't reverse.

## a11y notes
- `OfflineBanner` uses `role="status"` + `aria-live="polite"`.
- `NotificationCenter` items are only focusable/keyboard-activatable (`role="button"`, Enter/Space) when `onItemClick` is passed; otherwise they're static list rows — don't add a click handler without also wiring keyboard support.
- `ErrorState`'s retry button uses standard `Button` focus styles; label is a real button, not a link, since retrying an operation isn't a navigation.

## Example
```tsx
<NotificationCenter
  items={notifications}
  onMarkAllRead={markAllRead}
  onItemClick={(n) => router.push(n.href!)}
  itemActions={(n) => <Button variant="ghost" size="icon-xs" onClick={() => dismiss(n.id)}><X className="size-3.5" /></Button>}
/>
```

## Source attribution
All files in this folder are kit-original compositions over shadcn primitives (`empty`, `alert`,
`skeleton`) per `sources/CURATION.md`; no source code copied.
