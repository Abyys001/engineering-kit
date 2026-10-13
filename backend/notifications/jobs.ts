import { z } from "zod"

import { defineJob } from "../jobs/registry"

export const deliverJob = defineJob("notifications.deliver", z.object({ messageId: z.string().uuid() }))
