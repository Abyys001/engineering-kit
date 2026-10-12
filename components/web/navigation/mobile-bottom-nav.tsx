import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

export interface MobileNavItem {
  key: string
  label: string
  href: string
  icon: ReactNode
  badge?: ReactNode
}

export interface MobileBottomNavProps {
  items: MobileNavItem[]
  /** Key of the active item; pass your router's current path match, not a component-owned state. */
  activeKey: string
  /** Override the link element (e.g. Next's `<Link>` or React Router's `<Link>`) — must render its
   * own `href`/`to` from `item` and place `children` inside it. Defaults to a plain `<a>`. */
  renderLink?: (item: MobileNavItem, children: ReactNode) => ReactNode
  className?: string
}

/** Fixed bottom tab bar for mobile viewports. Max 5 items — more doesn't fit a thumb-reachable bar. */
export function MobileBottomNav({ items, activeKey, renderLink, className }: MobileBottomNavProps) {
  if (items.length > 5) {
    throw new Error(`MobileBottomNav supports up to 5 items, got ${items.length}`)
  }

  return (
    <nav
      aria-label="Primary"
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 flex border-t border-border bg-surface pb-[env(safe-area-inset-bottom)]",
        className,
      )}
    >
      {items.map((item) => {
        const active = item.key === activeKey
        const content = (
          <span
            className={cn(
              "flex flex-1 flex-col items-center gap-0.5 py-2 text-micro",
              active ? "text-brand" : "text-fg-subtle",
            )}
          >
            <span className="relative">
              {item.icon}
              {item.badge && <span className="absolute -end-1.5 -top-1.5">{item.badge}</span>}
            </span>
            {item.label}
          </span>
        )
        return renderLink ? (
          <span key={item.key} className="flex flex-1">
            {renderLink(item, content)}
          </span>
        ) : (
          <a key={item.key} href={item.href} aria-current={active ? "page" : undefined} className="flex flex-1">
            {content}
          </a>
        )
      })}
    </nav>
  )
}
