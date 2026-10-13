import Link from "next/link"
import type { ReactNode } from "react"

export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer: ReactNode }) {
  return (
    <main className="mx-auto grid min-h-dvh w-full max-w-5xl items-center gap-12 px-6 py-12 md:grid-cols-[1fr_26rem]">
      <section className="hidden md:block">
        <Link href="/" className="font-display text-title font-semibold tracking-tight">
          Workroom
        </Link>
        <h2 className="font-display mt-10 max-w-md text-balance text-[length:var(--xf-text-display)] leading-tight font-semibold">
          A quiet place for the work your team ships.
        </h2>
        <p className="mt-4 max-w-sm text-body-lg text-fg-muted">Projects, files and updates, scoped to your organisation and nothing else.</p>
      </section>
      <section className="rounded-2xl border border-border bg-card p-8 shadow-sm">
        <h1 className="font-display text-title-lg font-semibold">{title}</h1>
        <p className="mt-1 text-body text-fg-muted">{subtitle}</p>
        <div className="mt-6">{children}</div>
        <p className="mt-6 text-center text-caption text-fg-muted">{footer}</p>
      </section>
    </main>
  )
}
