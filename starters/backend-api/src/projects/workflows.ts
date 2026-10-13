import { defineWorkflow } from "../modules/notifications/workflows"

export const projectCreated = defineWorkflow<{ projectId: string; name: string }>({
  key: "project.created",
  name: "Project created",
  steps: [
    { channel: "in_app", render: (p) => ({ title: "Project created", body: `“${p.name}” is ready.`, actionUrl: `/projects/${p.projectId}` }) },
    { channel: "email", render: (p) => ({ title: `Project “${p.name}” created`, body: `Your project “${p.name}” is ready.` }) },
  ],
})
