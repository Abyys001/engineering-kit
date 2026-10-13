# notifications (Novu-style model on Postgres: workflows, steps, messages, preferences)

- **Subscriber** = user. **Workflow** = code (`defineWorkflow({ key, steps })`). **Step** = a channel
  (`in_app` | `email` | `push`) plus a `render(payload)`. **Message** = `notification_message` row.
  **Preference** = `notification_preference` (per tenant, user, workflow and channel).
- **trigger(scope, { workflow, userId, payload }):** checks preferences (critical channels can't be
  muted). It writes messages and outbox events in **one transaction**; the outbox relay → BullMQ
  `notifications.deliver` → `NotificationsProcessor` delivers idempotently.
- **Email:** React Email (`templates/basic-email.tsx`, or a step's own `email` element), rendered to
  HTML + text and sent over SMTP (`nodemailer`, MIT-0). Mailpit catches mail locally at http://localhost:8025.
- **In-app inbox:**
  - `GET /notifications` (keyset pagination, unread count)
  - `POST /notifications/:id/read`
  - `POST /notifications/read-all`
  - `GET/PUT /notifications/preferences`
  - `GET /notifications/workflows`
- **Push:** the `PUSH_PROVIDER` interface. The default marks messages `skipped` until FCM/APNs/Web Push
  is wired.
- **`MailerService`** is exported. The starter routes Better Auth's emails (verification, reset, magic
  link, invites) through it.

Data model after Novu (`sources/backend/novu`, MIT outside `enterprise/`). It's re-implemented, not
copied, and nothing is taken from `enterprise/`.
