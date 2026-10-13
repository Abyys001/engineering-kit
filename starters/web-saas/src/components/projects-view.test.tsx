import { screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { http, HttpResponse } from "msw"
import { describe, expect, it } from "vitest"

import { getAccessControllerListMockHandler } from "~/api/generated/access/access.msw"
import { getProjectsControllerCreateMockHandler, getProjectsControllerListMockHandler } from "~/api/generated/projects/projects.msw"
import type { ProjectsControllerCreateBody } from "~/api/model"
import { ProjectsView } from "~/components/projects-view"
import { server } from "~/test/server"
import { renderWithClient } from "~/test/render"

const project = (name: string) => ({
  id: "0190a3c1-7b2e-7c3a-8d4f-1a2b3c4d5e6f",
  name,
  description: null,
  budget: { minor: "150050", currency: "EUR" },
  createdAt: "2026-10-13T10:00:00.000Z",
  updatedAt: "2026-10-13T10:00:00.000Z",
})
const grant = (permissions: string[]) => getAccessControllerListMockHandler({ tenantId: "org_1", permissions })

describe("ProjectsView", () => {
  it("shows the empty state with a create action for members who can create", async () => {
    server.use(grant(["project:*"]), getProjectsControllerListMockHandler({ items: [], nextCursor: null }))
    renderWithClient(<ProjectsView />)
    expect(await screen.findByText("No projects yet")).toBeInTheDocument()
    expect(await screen.findByRole("button", { name: /create a project/i })).toBeInTheDocument()
  })

  it("hides every create control when project:create is missing (the server still enforces)", async () => {
    server.use(grant(["project:read"]), getProjectsControllerListMockHandler({ items: [], nextCursor: null }))
    renderWithClient(<ProjectsView />)
    expect(await screen.findByText("No projects yet")).toBeInTheDocument()
    expect(screen.getByText(/ask an admin/i)).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: /new project|create a project/i })).not.toBeInTheDocument()
  })

  it("lists projects with exact minor-unit formatting", async () => {
    server.use(grant(["project:read"]), getProjectsControllerListMockHandler({ items: [project("Website relaunch")], nextCursor: null }))
    renderWithClient(<ProjectsView />)
    const link = await screen.findByRole("link", { name: /website relaunch/i })
    expect(within(link).getByText("€1,500.50")).toBeInTheDocument()
  })

  it("creates a project: sends minor units + an Idempotency-Key, then shows the new row", async () => {
    let body: ProjectsControllerCreateBody | undefined
    let key: string | null = null
    let created = false
    server.use(
      grant(["project:create", "project:read"]),
      http.get("*/projects", () => HttpResponse.json({ items: created ? [project("Brand refresh")] : [], nextCursor: null })),
      http.post("*/projects", async ({ request }) => {
        body = (await request.json()) as ProjectsControllerCreateBody
        key = request.headers.get("idempotency-key")
        created = true
        return HttpResponse.json(project("Brand refresh"), { status: 201 })
      }),
    )
    const user = userEvent.setup()
    renderWithClient(<ProjectsView />)
    await user.click(await screen.findByRole("button", { name: /new project/i }))
    await user.type(screen.getByLabelText("Name"), "Brand refresh")
    await user.type(screen.getByLabelText(/budget/i), "1500.50")
    await user.click(screen.getByRole("button", { name: "Create project" }))

    expect(await screen.findByRole("link", { name: /brand refresh/i })).toBeInTheDocument()
    expect(body).toEqual({ name: "Brand refresh", budget: { minor: "150050", currency: "EUR" } })
    expect(key).toMatch(/^[0-9a-f-]{36}$/)
  })

  it("maps server problem errors onto form fields", async () => {
    server.use(
      grant(["project:create"]),
      getProjectsControllerListMockHandler({ items: [], nextCursor: null }),
      http.post("*/projects", () =>
        HttpResponse.json(
          { type: "about:blank", title: "Validation failed", status: 422, errors: [{ path: "name", message: "Name is already taken" }] },
          { status: 422, headers: { "content-type": "application/problem+json" } },
        ),
      ),
    )
    const user = userEvent.setup()
    renderWithClient(<ProjectsView />)
    await user.click(await screen.findByRole("button", { name: /new project/i }))
    await user.type(screen.getByLabelText("Name"), "Dup")
    await user.type(screen.getByLabelText(/budget/i), "10")
    await user.click(screen.getByRole("button", { name: "Create project" }))
    expect(await screen.findByText("Name is already taken")).toBeInTheDocument()
    expect(screen.getByLabelText("Name")).toHaveAttribute("aria-invalid", "true")
  })

  it("rejects an invalid amount client-side without calling the API", async () => {
    let called = false
    server.use(
      grant(["project:create"]),
      getProjectsControllerListMockHandler({ items: [], nextCursor: null }),
      getProjectsControllerCreateMockHandler(() => {
        called = true
        return project("x")
      }),
    )
    const user = userEvent.setup()
    renderWithClient(<ProjectsView />)
    await user.click(await screen.findByRole("button", { name: /new project/i }))
    await user.type(screen.getByLabelText("Name"), "Bad money")
    await user.type(screen.getByLabelText(/budget/i), "12abc")
    await user.click(screen.getByRole("button", { name: "Create project" }))
    expect(await screen.findByText(/enter an amount/i)).toBeInTheDocument()
    await waitFor(() => expect(called).toBe(false))
  })
})
