import type { ReactNode } from "react"

export interface NotificationItem {
  id: string
  title: string
  description?: string
  createdAt: string | Date
  read: boolean
  /** e.g. a link to the related request. Rendered as the item's click target when present. */
  href?: string
  icon?: ReactNode
}
