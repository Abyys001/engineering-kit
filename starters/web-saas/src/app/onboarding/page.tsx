"use client"

import { Building2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useState, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { AuthShell } from "~/components/auth-shell"
import { authClient } from "~/lib/auth-client"

const slugify = (name: string) =>
  `${name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "org"}-${crypto.randomUUID().slice(0, 6)}`

export default function OnboardingPage() {
  const router = useRouter()
  const session = authClient.useSession()
  const orgs = authClient.useListOrganizations()
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!session.isPending && !session.data) router.replace("/sign-in?next=/onboarding")
  }, [session.isPending, session.data, router])

  async function activate(organizationId: string) {
    const { error: failure } = await authClient.organization.setActive({ organizationId })
    if (failure) throw new Error(failure.message ?? "Could not switch organisation")
    router.replace("/projects")
  }

  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const name = String(new FormData(e.currentTarget).get("name") ?? "").trim()
    setBusy(true)
    setError(undefined)
    try {
      const { data, error: failure } = await authClient.organization.create({ name, slug: slugify(name) })
      if (failure || !data) throw new Error(failure?.message ?? "Could not create the organisation")
      await activate(data.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
      setBusy(false)
    }
  }

  const existing = orgs.data ?? []

  return (
    <AuthShell
      title="Set up your organisation"
      subtitle="Everything in Workroom lives inside an organisation. You can add teammates later."
      footer="You can create more organisations from the menu at any time."
    >
      {existing.length > 0 && (
        <div className="mb-6 flex flex-col gap-2">
          <p className="text-caption font-medium text-fg-muted">Continue with</p>
          {existing.map((org) => (
            <Button key={org.id} variant="outline" className="justify-start" onClick={() => void activate(org.id).catch((err: Error) => setError(err.message))}>
              <Building2 /> {org.name}
            </Button>
          ))}
          <p className="mt-2 text-caption font-medium text-fg-muted">Or start a new one</p>
        </div>
      )}
      <form onSubmit={create} className="flex flex-col gap-5">
        <Field>
          <FieldLabel htmlFor="name">Organisation name</FieldLabel>
          <Input id="name" name="name" placeholder="Acme Studio" required minLength={2} />
        </Field>
        {error && <FieldError role="alert">{error}</FieldError>}
        <Button type="submit" loading={busy}>
          Create organisation
        </Button>
      </form>
    </AuthShell>
  )
}
