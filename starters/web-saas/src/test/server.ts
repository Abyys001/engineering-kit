import { setupServer } from "msw/node"

// Handlers are added per test from Orval's generated mocks (src/api/generated/*/*.msw.ts).
export const server = setupServer()
