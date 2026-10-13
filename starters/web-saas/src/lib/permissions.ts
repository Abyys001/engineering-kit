import { useAccessControllerList } from "~/api/generated/access/access"

/** Same matching as the server (`backend/authorization/can.ts`): "*" matches any resource or action. */
export function can(granted: readonly string[], permission: string): boolean {
  const [resource, action] = permission.split(":")
  return granted.some((g) => {
    const [r, a] = g.split(":")
    return (r === "*" || r === resource) && (a === "*" || a === action)
  })
}

/**
 * Permission-aware UI. This only hides or disables controls; the API enforces every permission, so a
 * stale or tampered client can never do more than the role allows.
 */
export function usePermissions() {
  const query = useAccessControllerList({ query: { staleTime: 60_000 } })
  const granted = query.data?.permissions ?? []
  return {
    isLoading: query.isPending,
    permissions: granted,
    can: (permission: string) => can(granted, permission),
  }
}
