import { describe, expect, it } from "vitest"

import { checkUpload, objectKey, safeFilename, UPLOAD_POLICY } from "./keys"

describe("file keys", () => {
  it("never lets user input create path segments", () => {
    expect(safeFilename("../../etc/passwd")).toBe("passwd")
    expect(safeFilename("C:\\temp\\report final.pdf")).toBe("report-final.pdf")
    expect(safeFilename("..")).toBe("file")
    expect(safeFilename("گزارش ماه.pdf")).toBe("گزارش-ماه.pdf")
  })

  it("prefixes keys with tenant and date", () => {
    const key = objectKey("org_1", "a b.png", new Date(Date.UTC(2026, 9, 13)))
    expect(key).toMatch(/^org_1\/2026\/10\/[0-9a-f-]{36}\/a-b\.png$/)
  })

  it("enforces the upload policy", () => {
    expect(checkUpload("image/png", 1024)).toBeNull()
    expect(checkUpload("application/x-msdownload", 10)).toMatch(/not allowed/)
    expect(checkUpload("image/png", UPLOAD_POLICY.maxBytes + 1)).toMatch(/larger/)
    expect(checkUpload("image/png", 0)).toMatch(/positive/)
  })
})
