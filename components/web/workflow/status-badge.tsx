import {
  ArrowUpRight,
  Ban,
  BadgeCheck,
  CheckCheck,
  CircleCheck,
  CircleDashed,
  CircleHelp,
  CirclePause,
  CircleX,
  ClockAlert,
  Eye,
  Hourglass,
  IdCard,
  LoaderCircle,
  OctagonX,
  RefreshCw,
  ScanFace,
  Send,
  UserRoundSearch,
  Wallet,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { requestStatuses, type RequestStatus, type StatusTone } from "@/lib/xfam-status"

// Maps the Lucide kebab-case icon names in xfam-status.ts to their component. Kept explicit
// (not a dynamic import of the whole icon set) so bundlers can tree-shake unused icons.
const ICONS: Record<string, LucideIcon> = {
  "circle-dashed": CircleDashed,
  send: Send,
  "id-card": IdCard,
  "scan-face": ScanFace,
  wallet: Wallet,
  "loader-circle": LoaderCircle,
  "check-check": CheckCheck,
  "circle-x": CircleX,
  eye: Eye,
  "circle-help": CircleHelp,
  "user-round-search": UserRoundSearch,
  "badge-check": BadgeCheck,
  "refresh-cw": RefreshCw,
  hourglass: Hourglass,
  "arrow-up-right": ArrowUpRight,
  "circle-check": CircleCheck,
  ban: Ban,
  "octagon-x": OctagonX,
  "clock-alert": ClockAlert,
  "circle-pause": CirclePause,
}

const TONE_CLASSES: Record<StatusTone, string> = {
  neutral: "bg-neutral-subtle text-neutral-subtle-fg border-neutral-border",
  info: "bg-info-subtle text-info-subtle-fg border-info-border",
  warning: "bg-warning-subtle text-warning-subtle-fg border-warning-border",
  success: "bg-success-subtle text-success-subtle-fg border-success-border",
  danger: "bg-danger-subtle text-danger-subtle-fg border-danger-border",
}

export interface StatusBadgeProps {
  status: RequestStatus
  /** Human label; pass an i18n lookup (e.g. `t(\`status.${status}\`)`) rather than the raw key. */
  label: string
  className?: string
}

/** Status pill driven by `@/lib/xfam-status`: icon + text so meaning isn't colour-only. */
export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const meta = requestStatuses[status]
  const Icon = ICONS[meta.icon]
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-caption font-medium",
        TONE_CLASSES[meta.tone],
        className,
      )}
    >
      {Icon && <Icon className="size-3.5 shrink-0" aria-hidden="true" />}
      {label}
    </span>
  )
}
