import { defineConfig } from "orval"

const input = { target: "../backend-api/openapi.json" }

export default defineConfig({
  // TanStack Query v5 hooks + typed models + MSW handlers with faker data.
  api: {
    input,
    output: {
      mode: "tags-split",
      target: "src/api/generated",
      schemas: "src/api/model",
      client: "react-query",
      httpClient: "fetch",
      mock: { generators: [{ type: "msw", delay: false }] },
      clean: true,
      override: {
        mutator: { path: "src/api/fetcher.ts", name: "apiFetch" },
        fetch: { includeHttpResponseReturnType: false },
        query: { useInfinite: true, useInfiniteQueryParam: "before" },
      },
    },
  },
  // Zod schemas for request/response validation (form resolvers, runtime parsing).
  zod: {
    input,
    output: { mode: "tags-split", target: "src/api/zod", client: "zod", fileExtension: ".zod.ts", clean: true },
  },
})
