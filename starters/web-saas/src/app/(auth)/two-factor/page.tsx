"use client"

import { useRouter } from "next/navigation"
import { useState, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { AuthShell } from "~/components/auth-shell"
import { authClient } from "~/lib/auth-client"

export default function TwoFactorPage() {
  const router = useRouter()
  const [error, setError] = useState<string>()

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const code = String(new FormData(e.currentTarget).get("code") ?? "")
    const { error: failure } = await authClient.twoFactor.verifyTotp({ code })
    if (failure) setError(failure.message ?? "That code did not work")
    else router.replace("/projects")
  }

  return (
    <AuthShell title="Two-step verification" subtitle="Enter the 6-digit code from your authenticator app." footer="Lost your device? Use a backup code.">
      <form onSubmit={onSubmit} className="flex flex-col gap-5">
        <Field>
          <FieldLabel htmlFor="code">Code</FieldLabel>
          <Input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" required />
        </Field>
        {error && <FieldError role="alert">{error}</FieldError>}
        <Button type="submit">Verify</Button>
      </form>
    </AuthShell>
  )
}
