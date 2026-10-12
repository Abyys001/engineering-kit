# Workflow components (web)

Status, progress, approval, and audit-trail primitives driven by `@/lib/xfam-status`. No API
calls; all data and i18n labels come in through props/callbacks.

| File | What it does |
|---|---|
| `status-badge.tsx` | `<StatusBadge status label>`: tone + icon + text pill from `requestStatuses`, so status is never colour-only |
| `stepper.tsx` | `<Stepper steps currentKey>`: generic multi-step wizard header, horizontal or vertical, `stateOverrides` for error states |
| `request-progress.tsx` | `<RequestProgress currentPhase labelForPhase>`: phase stepper built from `statusPhases` (request → verification → payment → review → transfer → done) on top of `Stepper` |
| `timeline.tsx` | `<Timeline entries>`: generic dated vertical timeline (connector line, tone dot, title/description) |
| `activity-feed.tsx` | `<ActivityFeed entries>`: audit/activity feed (actor avatar, action text, optional field diff) built on `Timeline` |
| `sla-indicator.tsx` | `getSlaState()` (pure: ok / at-risk / breached from a due `Date`) + `<SlaIndicator dueAt labelForState>` |
| `approval-actions.tsx` | `<ApprovalActions onApprove onReject onRequestInfo?>`: approve / reject-with-required-reason / request-info, composed on `alert-dialog` |
| `confirm-dialog.tsx` | `<ConfirmDialog>`: generic confirm, plus a `dangerous={{ confirmPhrase }}` variant that locks the confirm button until the phrase is typed |

## Dependencies
- `lucide-react` — status icons (mapped explicitly in `status-badge.tsx`, not a dynamic import of the whole icon set), `Check` for the stepper
- `@/components/ui/{alert-dialog,button,input,textarea}` — shadcn Base UI primitives
- `@/lib/xfam-status` — generated status/phase metadata (`requestStatuses`, `statusPhases`)

## RTL notes
`Timeline`/`ActivityFeed` use logical positioning (`ps-6`, `start-[...]`) for the connector line
and dot so they mirror correctly under `dir="rtl"`. `Stepper` connectors are plain flex order,
which already flips with the container's `dir`.

## a11y notes
- `StatusBadge`/`SlaIndicator` communicate state through icon + text, never colour alone.
- `Stepper` sets `aria-current="step"` on the active item.
- `ApprovalActions`' reject dialog disables the confirm action until a reason is entered; the
  textarea's placeholder doubles as a visible label — pair with a `FieldLabel` if the product
  needs a persistent label.
- `ConfirmDialog`'s dangerous variant is a WCAG-friendly alternative to "type DELETE" patterns
  that rely on colour/emphasis alone — the button stays disabled (not just styled differently)
  until the phrase matches.

## Example
```tsx
<RequestProgress
  currentPhase={requestStatuses[request.status].phase}
  errored={requestStatuses[request.status].tone === "danger"}
  labelForPhase={(phase) => t(`phase.${phase}`)}
/>
<StatusBadge status={request.status} label={t(`status.${request.status}`)} />
```

## Source attribution
`timeline.tsx`'s connector-line layout pattern (group + absolute indicator/separator) is adapted
from Origin UI's `timeline.tsx` (MIT, `sources/web/originui@f4f366a`), rebuilt as a data-driven
`entries[]` API instead of the upstream's step-indexed compound-component API and ported off
Radix `Slot`. All other files in this folder are kit-original.
