"use client"

import { Bell, FolderKanban, LogOut } from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useNotificationsControllerInbox } from "~/api/generated/notifications/notifications"
import { authClient } from "~/lib/auth-client"

const NAV = [
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/notifications", label: "Inbox", icon: Bell },
] as const

export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const session = authClient.useSession()
  const activeOrg = authClient.useActiveOrganization()
  const hasOrg = Boolean(session.data?.session.activeOrganizationId)
  const unread = useNotificationsControllerInbox({ limit: 1 }, { query: { enabled: hasOrg, refetchInterval: 30_000 } })

  useEffect(() => {
    if (session.isPending) return
    if (!session.data) router.replace(`/sign-in?next=${encodeURIComponent(pathname)}`)
    else if (!hasOrg) router.replace("/onboarding")
  }, [session.isPending, session.data, hasOrg, pathname, router])

  if (!hasOrg) return <div className="grid min-h-dvh place-items-center text-fg-muted" role="status">Loading…</div>

  const unreadCount = unread.data?.unread ?? 0

  return (
    <div className="min-h-dvh">
      <header className="border-b border-border bg-card/70 backdrop-blur">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-x-8 gap-y-2 px-6 py-4">
          <Link href="/projects" className="font-display text-title font-semibold tracking-tight">
            Workroom
          </Link>
          <nav aria-label="Main" className="flex items-center gap-1">
            {NAV.map(({ href, label, icon: Icon }) => {
              const active = pathname.startsWith(href)
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn("flex items-center gap-2 rounded-full px-4 py-2 text-body text-fg-muted transition-colors hover:text-fg", active && "bg-accent font-medium text-fg")}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {label}
                  {href === "/notifications" && unreadCount > 0 && (
                    <span className="tabular rounded-full bg-primary px-1.5 text-micro text-primary-foreground" aria-label={`${unreadCount} unread`}>
                      {unreadCount}
                    </span>
                  )}
                </Link>
              )
            })}
          </nav>
          <div className="ms-auto flex items-center gap-3">
            <span className="hidden text-caption text-fg-muted sm:inline" data-testid="active-org">
              {activeOrg.data?.name}
            </span>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Sign out"
              onClick={() => void authClient.signOut().then(() => router.replace("/sign-in"))}
            >
              <LogOut />
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-12">{children}</main>
    </div>
  )
}
