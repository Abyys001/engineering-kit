import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { http, HttpResponse } from "msw"
import { describe, expect, it } from "vitest"

import { getAccessControllerListMockHandler } from "~/api/generated/access/access.msw"
import {
  getNotificationsControllerInboxMockHandler,
  getNotificationsControllerPreferencesMockHandler,
  getNotificationsControllerWorkflowsMockHandler,
} from "~/api/generated/notifications/notifications.msw"
import { NotificationsView } from "~/components/notifications-view"
import { server } from "~/test/server"
import { renderWithClient } from "~/test/render"

const note = (id: string, title: string, readAt: string | null) => ({ id, workflow: "welcome", title, body: `${title} body`, actionUrl: null, readAt, createdAt: "2026-10-13T10:00:00.000Z" })
const base = [
  getAccessControllerListMockHandler({ tenantId: "org_1", permissions: ["notification:*"] }),
  getNotificationsControllerWorkflowsMockHandler([{ key: "welcome", name: "Welcome", channels: ["in_app", "email"] }]),
]

describe("NotificationsView", () => {
  it("shows the unread count and marks one notification read", async () => {
    let readId: string | undefined
    server.use(
      ...base,
      getNotificationsControllerPreferencesMockHandler([]),
      getNotificationsControllerInboxMockHandler({ items: [note("n1", "Welcome aboard", null), note("n2", "Old news", "2026-10-12T10:00:00.000Z")], unread: 1, nextCursor: null }),
      http.post("*/notifications/:id/read", ({ params }) => {
        readId = String(params.id)
        return HttpResponse.json({ updated: 1 }, { status: 201 })
      }),
    )
    const user = userEvent.setup()
    renderWithClient(<NotificationsView />)
    expect(await screen.findByText("1 unread")).toBeInTheDocument()
    expect(screen.getAllByRole("button", { name: "Mark read" })).toHaveLength(1)
    await user.click(screen.getByRole("button", { name: "Mark read" }))
    expect(readId).toBe("n1")
  })

  it("shows the empty state when the inbox is empty", async () => {
    server.use(...base, getNotificationsControllerPreferencesMockHandler([]), getNotificationsControllerInboxMockHandler({ items: [], unread: 0, nextCursor: null }))
    renderWithClient(<NotificationsView />)
    expect(await screen.findByText("Nothing here yet")).toBeInTheDocument()
  })

  it("renders preferences from the API (default on) and saves a toggle", async () => {
    let saved: unknown
    server.use(
      ...base,
      getNotificationsControllerInboxMockHandler({ items: [], unread: 0, nextCursor: null }),
      getNotificationsControllerPreferencesMockHandler([{ workflow: "welcome", channel: "email", enabled: false }]),
      http.put("*/notifications/preferences", async ({ request }) => {
        saved = await request.json()
        return HttpResponse.json([{ workflow: "welcome", channel: "in_app", enabled: false }])
      }),
    )
    const user = userEvent.setup()
    renderWithClient(<NotificationsView />)
    const inApp = await screen.findByRole("switch", { name: "Welcome via In app" })
    expect(inApp).toBeChecked()
    expect(screen.getByRole("switch", { name: "Welcome via Email" })).not.toBeChecked()
    await user.click(inApp)
    expect(saved).toEqual({ workflow: "welcome", channel: "in_app", enabled: false })
  })

  it("disables preference toggles without notification:update", async () => {
    server.use(
      getAccessControllerListMockHandler({ tenantId: "org_1", permissions: ["notification:read"] }),
      getNotificationsControllerWorkflowsMockHandler([{ key: "welcome", name: "Welcome", channels: ["in_app"] }]),
      getNotificationsControllerPreferencesMockHandler([]),
      getNotificationsControllerInboxMockHandler({ items: [note("n1", "Hi", null)], unread: 1, nextCursor: null }),
    )
    renderWithClient(<NotificationsView />)
    expect(await screen.findByRole("switch", { name: "Welcome via In app" })).toHaveAttribute("aria-disabled", "true")
    expect(screen.queryByRole("button", { name: "Mark read" })).not.toBeInTheDocument()
  })
})
