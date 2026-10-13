import type { ReactElement } from "react"

import type { Channel } from "./schema"

export interface RenderedStep {
  title: string
  body: string
  actionUrl?: string
  /** Email only: a React Email element; falls back to the basic template with title/body. */
  email?: ReactElement
}

export interface WorkflowStep<P> {
  channel: Channel
  render: (payload: P) => RenderedStep
}

export interface Workflow<P = Record<string, unknown>> {
  key: string
  name: string
  /** Critical workflows (security, billing) ignore opt-outs for these channels. */
  critical?: Channel[]
  steps: WorkflowStep<P>[]
}

const workflows = new Map<string, Workflow<never>>()

/** Code-first workflow (Novu Framework style): versioned with the app, reviewed in PRs. */
export function defineWorkflow<P>(wf: Workflow<P>): Workflow<P> {
  if (!/^[a-z][a-z0-9-]*(\.[a-z0-9-]+)*$/.test(wf.key)) throw new Error(`invalid workflow key ${wf.key}`)
  if (workflows.has(wf.key)) throw new Error(`workflow ${wf.key} is already defined`)
  workflows.set(wf.key, wf as Workflow<never>)
  return wf
}

export function getWorkflow(key: string): Workflow<Record<string, unknown>> | undefined {
  return workflows.get(key) as Workflow<Record<string, unknown>> | undefined
}

export function listWorkflows() {
  return [...workflows.values()].map((w) => ({ key: w.key, name: w.name, channels: [...new Set(w.steps.map((s) => s.channel))] }))
}

/** A step is delivered unless the user opted out of that workflow/channel (critical channels can't be muted). */
export function shouldDeliver(wf: Workflow<never>, channel: Channel, preference: boolean | undefined): boolean {
  if (wf.critical?.includes(channel)) return true
  return preference ?? true
}
