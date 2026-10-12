import { describe, expect, it } from "vitest"

import { groupIdentifier, maskIdentifier } from "./identifier"

describe("groupIdentifier", () => {
  it("groups in 4s by default", () => {
    expect(groupIdentifier("GB29NWBK60161331926819")).toBe("GB29 NWBK 6016 1331 9268 19")
  })

  it("tolerates pre-existing whitespace", () => {
    expect(groupIdentifier("GB29 NWBK6016 1331926819")).toBe("GB29 NWBK 6016 1331 9268 19")
  })

  it("supports a custom group size", () => {
    expect(groupIdentifier("123456789012", 3)).toBe("123 456 789 012")
  })
})

describe("maskIdentifier", () => {
  it("masks all but the trailing visible characters", () => {
    expect(maskIdentifier("GB29NWBK60161331926819", 4)).toBe("•••• •••• •••• •••• •• 6819")
  })

  it("keeps the last N characters readable", () => {
    const masked = maskIdentifier("GB29NWBK60161331926819", 4)
    expect(masked.endsWith("6819")).toBe(true)
    expect(masked.replace(/\s+/g, "")).not.toContain("GB29")
  })

  it("returns the value unmasked when shorter than the visible window", () => {
    expect(maskIdentifier("1234", 4)).toBe("1234")
  })

  it("keeps a card number's last 4 digits as one clean group", () => {
    expect(maskIdentifier("4242424242424242", 4)).toBe("•••• •••• •••• 4242")
  })
})
