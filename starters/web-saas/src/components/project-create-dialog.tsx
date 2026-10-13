"use client"

import { useQueryClient } from "@tanstack/react-query"
import { useState, type FormEvent } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useProjectsControllerCreate } from "~/api/generated/projects/projects"
import { ProjectsControllerCreateBody } from "~/api/zod/projects/projects.zod"
import { formErrorsFrom, type FormErrors } from "~/lib/problem-form"
import { toMinor } from "~/lib/money"
import { invalidatePath } from "~/lib/query"

// API paths → form field names.
const FIELD_MAP = { "budget.minor": "budget", "budget.currency": "budget", budget: "budget" }
const CURRENCY = "EUR"

export function ProjectCreateDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const client = useQueryClient()
  const [errors, setErrors] = useState<FormErrors>({ fields: {} })
  // One key per attempt: a double click or network retry of the same submit creates the project once.
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID())
  const create = useProjectsControllerCreate({ request: { headers: { "Idempotency-Key": idempotencyKey } } })

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const minor = toMinor(String(form.get("budget") ?? ""))
    const description = String(form.get("description") ?? "").trim()
    if (minor === null) return setErrors({ fields: { budget: "Enter an amount like 1500 or 1500.50" } })

    const parsed = ProjectsControllerCreateBody.safeParse({
      name: String(form.get("name") ?? "").trim(),
      ...(description && { description }),
      budget: { minor, currency: CURRENCY },
    })
    if (!parsed.success) {
      const fields: Record<string, string> = {}
      for (const issue of parsed.error.issues) fields[String(issue.path[0] === "budget" ? "budget" : issue.path[0])] ??= issue.message
      return setErrors({ fields })
    }

    setErrors({ fields: {} })
    try {
      await create.mutateAsync({ data: parsed.data })
      await invalidatePath(client, "/projects")
      toast.success("Project created")
      setIdempotencyKey(crypto.randomUUID())
      onOpenChange(false)
    } catch (err) {
      setErrors(formErrorsFrom(err, FIELD_MAP))
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New project</DialogTitle>
          <DialogDescription>Give it a name and a budget. You can attach files once it exists.</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} noValidate aria-busy={create.isPending}>
          <FieldGroup className="gap-5">
            <Field data-invalid={Boolean(errors.fields.name)}>
              <FieldLabel htmlFor="project-name">Name</FieldLabel>
              <Input id="project-name" name="name" autoComplete="off" aria-invalid={Boolean(errors.fields.name)} />
              {errors.fields.name && <FieldError>{errors.fields.name}</FieldError>}
            </Field>
            <Field data-invalid={Boolean(errors.fields.budget)}>
              <FieldLabel htmlFor="project-budget">Budget ({CURRENCY})</FieldLabel>
              <Input id="project-budget" name="budget" inputMode="decimal" placeholder="1500.00" autoComplete="off" aria-invalid={Boolean(errors.fields.budget)} />
              {errors.fields.budget ? <FieldError>{errors.fields.budget}</FieldError> : <FieldDescription>Stored in cents, so there is no rounding.</FieldDescription>}
            </Field>
            <Field data-invalid={Boolean(errors.fields.description)}>
              <FieldLabel htmlFor="project-description">Description (optional)</FieldLabel>
              <Textarea id="project-description" name="description" rows={3} aria-invalid={Boolean(errors.fields.description)} />
              {errors.fields.description && <FieldError>{errors.fields.description}</FieldError>}
            </Field>
            {errors.form && <FieldError role="alert">{errors.form}</FieldError>}
          </FieldGroup>
          <DialogFooter className="mt-6">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={create.isPending}>
              Create project
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
