import { Bell, Home, Inbox, Search, Settings, User, Wallet } from "lucide-react"
import { useState } from "react"

import presetsJson from "../../../../../tokens/dist/themes/presets.json"
import { Icon3D } from "../kit/3d/icon-3d"
import { KpiCard } from "../kit/data-display/kpi-card"
import { EmptyState } from "../kit/feedback/empty-state"
import { MobileBottomNav } from "../kit/navigation/mobile-bottom-nav"
import { Button } from "../kit/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../kit/ui/card"
import { Field, FieldGroup, FieldLabel, FieldDescription } from "../kit/ui/field"
import { Input } from "../kit/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../kit/ui/table"
import { StatusBadge } from "../kit/workflow/status-badge"
import type { RequestStatus } from "../kit/lib/xfam-status"

export type PresetMeta = (typeof presetsJson.presets)[number]
export const PRESETS: PresetMeta[] = presetsJson.presets

const rows: { id: string; customer: string; amount: string; status: RequestStatus; label: string }[] = [
  { id: "R-1042", customer: "Mina Rahimi", amount: "€1,250.00", status: "under_review", label: "Under review" },
  { id: "R-1041", customer: "Jonas Weber", amount: "€320.50", status: "awaiting_payment", label: "Awaiting payment" },
  { id: "R-1040", customer: "Leyla Aydın", amount: "€4,900.00", status: "completed", label: "Completed" },
  { id: "R-1039", customer: "Omid Karimi", amount: "€78.20", status: "needs_information", label: "Needs information" },
  { id: "R-1038", customer: "Sofia Marín", amount: "€2,015.75", status: "rejected", label: "Rejected" },
]

/** Kit asset paths the preset metadata points at, as an Icon3D name or illustration file. */
function emptyArt(meta: PresetMeta) {
  if (meta["icons-3d"].startsWith("assets/icons-3d/3dicons")) return <Icon3D name="icons-3d/3dicons/folder-clay" size={96} tilt={false} />
  if (meta["icons-3d"].startsWith("assets/icons-3d/fluent-emoji")) return <Icon3D name="icons-3d/fluent-emoji/inbox-tray" size={96} tilt={false} />
  if (meta.illustrations.includes("peeps")) return <img src="/illustrations/people/peeps/peep-sitting-1.svg" alt="" className="h-28" />
  return <Inbox className="size-10 text-fg-subtle" aria-hidden="true" />
}

/** The same product surface in every preset: hero, dashboard, table, form, empty state, mobile screen. */
export function PresetBoard({ meta }: { meta: PresetMeta }) {
  const [dark, setDark] = useState(meta["default-mode"] === "dark")
  const rtl = "dir" in meta && meta.dir === "rtl"
  return (
    <div data-preset={meta.id} className={dark ? "dark" : undefined}>
      <div className="min-h-screen bg-bg text-fg" data-testid="preset-root">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-surface px-6 py-4">
          <div>
            <p className="text-caption text-fg-muted">Preset · {meta.id}</p>
            <h1 className="font-display text-title-lg">{meta.title}</h1>
            <p className="text-body text-fg-muted">{meta.character}</p>
          </div>
          <Button variant="outline" onClick={() => setDark((d) => !d)}>
            {dark ? "Light" : "Dark"} mode
          </Button>
        </header>

        {meta["3d"] === "hero" && (
          <section className="relative overflow-hidden border-b border-border">
            <img src="/decorative/generated-samples/mesh-gradient-42.svg" alt="" className="absolute inset-0 size-full object-cover opacity-60" />
            <div className="relative grid items-center gap-6 px-6 py-10 md:grid-cols-2">
              <div>
                <h2 className="font-display text-display leading-tight">Ship faster, together.</h2>
                <p className="mt-3 text-body-lg text-fg-muted">One workspace for requests, payments and approvals.</p>
                <div className="mt-6 flex gap-3">
                  <Button size="lg">Start free</Button>
                  <Button size="lg" variant="outline">Book a demo</Button>
                </div>
              </div>
              <img src="/3d/renders/scenes/retail-store-1200.webp" alt="Isometric retail store" className="w-full" width={1200} height={900} fetchPriority="high" decoding="async" />
            </div>
          </section>
        )}

        <main className="grid gap-6 p-6 lg:grid-cols-[1fr_380px]">
          <div className="grid gap-6">
            <section className="grid gap-4 sm:grid-cols-3" aria-label="Summary">
              <KpiCard label="Open requests" value="128" delta={12} comparisonLabel="vs last week" />
              <KpiCard label="Volume today" value="€84,210" delta={-3.4} comparisonLabel="vs yesterday" />
              <KpiCard label="Avg. handling" value="2h 14m" delta={-8} comparisonLabel="vs last week" />
            </section>

            <Card>
              <CardHeader>
                <CardTitle>Recent requests</CardTitle>
                <CardDescription>Latest customer requests across all queues.</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Request</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead className="text-end">Amount</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rows.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell className="font-mono">{r.id}</TableCell>
                        <TableCell>{r.customer}</TableCell>
                        <TableCell className="text-end tabular-nums" dir="ltr">{r.amount}</TableCell>
                        <TableCell><StatusBadge status={r.status} label={r.label} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>New payout</CardTitle>
                <CardDescription>Send funds to a saved beneficiary.</CardDescription>
              </CardHeader>
              <CardContent>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor={`${meta.id}-name`}>Beneficiary</FieldLabel>
                    <Input id={`${meta.id}-name`} defaultValue="Leyla Aydın" />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor={`${meta.id}-amount`}>Amount</FieldLabel>
                    <Input id={`${meta.id}-amount`} inputMode="decimal" defaultValue="1,250.00" dir="ltr" />
                    <FieldDescription>Fee: €2.50 · arrives in 1–2 business days</FieldDescription>
                  </Field>
                  <div className="flex gap-3">
                    <Button>Review payout</Button>
                    <Button variant="ghost">Cancel</Button>
                  </div>
                </FieldGroup>
              </CardContent>
            </Card>
          </div>

          <aside className="grid content-start gap-6">
            <Card>
              <CardContent className="py-6">
                <EmptyState
                  icon={emptyArt(meta)}
                  title="No saved reports yet"
                  description="Reports you save will show up here."
                  action={<Button variant="outline">Create report</Button>}
                />
              </CardContent>
            </Card>

            <div className="mx-auto w-[360px] overflow-hidden rounded-[28px] border border-border-strong bg-bg shadow-lg" aria-label="Mobile screen">
              <div className="space-y-3 p-4" dir={rtl ? "rtl" : "ltr"} lang={rtl ? "fa" : "en"}>
                <p className="text-caption text-fg-muted">{rtl ? "موجودی" : "Balance"}</p>
                <p className="font-display text-display tabular-nums" dir="ltr">€12,480.20</p>
                <div className="grid grid-cols-2 gap-2">
                  <Button className="h-[var(--xf-touch-target)]">{rtl ? "ارسال" : "Send"}</Button>
                  <Button variant="outline" className="h-[var(--xf-touch-target)]">{rtl ? "دریافت" : "Request"}</Button>
                </div>
                <div className="rounded-md border border-border bg-surface p-3">
                  <StatusBadge status="transfer_sent" label={rtl ? "ارسال شد" : "Transfer sent"} />
                  <p className="mt-2 text-body">{rtl ? "۳۲۰٫۵۰ یورو به یوناس" : "€320.50 to Jonas"}</p>
                </div>
              </div>
              <MobileBottomNav
                className="static"
                activeKey="home"
                items={[
                  { key: "home", label: "Home", href: "#", icon: <Home /> },
                  { key: "wallet", label: "Wallet", href: "#", icon: <Wallet /> },
                  { key: "search", label: "Search", href: "#", icon: <Search /> },
                  { key: "alerts", label: "Alerts", href: "#", icon: <Bell /> },
                  { key: "me", label: "Me", href: "#", icon: <User /> },
                ]}
              />
            </div>
          </aside>
        </main>
        <footer className="flex items-center gap-2 px-6 pb-6 text-caption text-fg-muted">
          <Settings className="size-4" aria-hidden="true" /> density {meta.density} · icons {meta["icon-family"]} · 3D {meta["3d"]} · motion {meta.motion}
        </footer>
      </div>
    </div>
  )
}
