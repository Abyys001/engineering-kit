"use client"

import { Fingerprint, Mail } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { AuthShell } from "~/components/auth-shell"
import { authClient } from "~/lib/auth-client"
import { safeNext } from "~/lib/safe-next"

export function SignInForm({ nextParam }: { nextParam: string | null }) {
  const router = useRouter()
  const next = safeNext(nextParam)
  const [error, setError] = useState<string>()
  const [notice, setNotice] = useState<string>()
  const [busy, setBusy] = useState(false)

  async function run(action: () => Promise<{ error: { message?: string } | null }>, done?: () => void) {
    setBusy(true)
    setError(undefined)
    setNotice(undefined)
    try {
      const { error: failure } = await action()
      if (failure) setError(failure.message ?? "Could not sign in")
      else done?.()
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not sign in")
    } finally {
      setBusy(false)
    }
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const email = String(form.get("email") ?? "")
    const password = String(form.get("password") ?? "")
    void run(() => authClient.signIn.email({ email, password }), () => router.replace(next))
  }

  function onMagicLink(form: HTMLFormElement) {
    const email = String(new FormData(form).get("email") ?? "")
    if (!email) return setError("Enter your email first")
    void run(
      () => authClient.signIn.magicLink({ email, callbackURL: `${window.location.origin}${next}` }),
      () => setNotice("Check your inbox for a sign-in link."),
    )
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to your workspace."
      footer={
        <>
          New here?{" "}
          <Link href="/sign-up" className="font-medium text-primary underline-offset-4 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate={false} aria-busy={busy}>
        <FieldGroup className="gap-5">
          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input id="email" name="email" type="email" autoComplete="username webauthn" required />
          </Field>
          <Field>
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <Input id="password" name="password" type="password" autoComplete="current-password" />
          </Field>
          {error && <FieldError role="alert">{error}</FieldError>}
          {notice && <p role="status" className="text-caption text-success-subtle-fg">{notice}</p>}
          <Button type="submit" loading={busy}>
            Sign in
          </Button>
          <div className="grid grid-cols-2 gap-3">
            <Button type="button" variant="outline" disabled={busy} onClick={(e) => e.currentTarget.form && onMagicLink(e.currentTarget.form)}>
              <Mail /> Magic link
            </Button>
            <Button type="button" variant="outline" disabled={busy} onClick={() => void run(() => authClient.signIn.passkey(), () => router.replace(next))}>
              <Fingerprint /> Passkey
            </Button>
          </div>
        </FieldGroup>
      </form>
    </AuthShell>
  )
}
