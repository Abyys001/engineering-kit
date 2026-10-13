import type { QueryClient } from "@tanstack/react-query"

/** Invalidate every Orval query (plain and infinite) whose key contains the API path, e.g. "/projects". */
export function invalidatePath(client: QueryClient, path: string) {
  return client.invalidateQueries({ predicate: (q) => q.queryKey.includes(path) })
}
