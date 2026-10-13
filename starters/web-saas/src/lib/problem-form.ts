import { isProblem } from "~/api/problem"

/** Where an API error path (`budget.minor`) shows up in a form whose field names differ from the payload. */
export type FieldMap = Record<string, string>

export interface FormErrors {
  fields: Record<string, string>
  /** Problems that belong to no field (conflict, forbidden, network…). */
  form?: string
}

/** Splits a thrown error into per-field messages (from `errors[].path`) and a form-level message. */
export function formErrorsFrom(error: unknown, map: FieldMap = {}): FormErrors {
  if (!isProblem(error)) return { fields: {}, form: error instanceof Error ? error.message : "Something went wrong" }
  const fields: Record<string, string> = {}
  for (const e of error.errors) {
    const key = map[e.path] ?? e.path
    fields[key] ??= e.message
  }
  return { fields, form: Object.keys(fields).length ? undefined : error.detail ?? error.title }
}
