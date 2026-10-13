"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { AuthShell } from "~/components/auth-shell"
import { authClient } from "~/lib/auth-client"

export default function SignUpPage() {
  const router = useRouter()
  const [error, setError] = useState<string>()
  const [verify, setVerify] = useState<string>()
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const email = String(form.get("email") ?? "")
    setBusy(true)
    setError(undefined)
    try {
      const { data, error: failure } = await authClient.signUp.email({
        name: String(form.get("name") ?? ""),
        email,
        password: String(form.get("password") ?? ""),
      })
      if (failure) setError(failure.message ?? "Could not create the account")
      // With email verification on, no session exists yet: the user continues from the email link.
      else if (data?.token) router.replace("/onboarding")
      else setVerify(email)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the account")
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Then set up an organisation for your team."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/sign-in" className="font-medium text-primary underline-offset-4 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      {verify ? (
        <p role="status" className="text-body">
          We sent a verification link to <strong>{verify}</strong>. Open it to finish signing up.
        </p>
      ) : (
        <form onSubmit={onSubmit} aria-busy={busy}>
          <FieldGroup className="gap-5">
            <Field>
              <FieldLabel htmlFor="name">Your name</FieldLabel>
              <Input id="name" name="name" autoComplete="name" required />
            </Field>
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input id="email" name="email" type="email" autoComplete="email" required />
            </Field>
            <Field>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Input id="password" name="password" type="password" autoComplete="new-password" minLength={10} required />
              <FieldDescription>At least 10 characters.</FieldDescription>
            </Field>
            {error && <FieldError role="alert">{error}</FieldError>}
            <Button type="submit" loading={busy}>
              Create account
            </Button>
          </FieldGroup>
        </form>
      )}
    </AuthShell>
  )
}
