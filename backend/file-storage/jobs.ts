import { z } from "zod"

import { defineJob } from "../jobs/registry"

export const scanFileJob = defineJob("files.scan", z.object({ fileId: z.string().uuid() }))
export const imageVariantsJob = defineJob("files.variants", z.object({ fileId: z.string().uuid() }))

/** Widths generated for images (WebP). */
export const VARIANT_WIDTHS = [320, 1024] as const
