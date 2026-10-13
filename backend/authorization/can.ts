/**
 * Permission check shared by API guard and clients. Mirrors Refine's access-control contract
 * (`can({ resource, action }) → { can, reason }`) so a Refine/React admin can call GET /access/can.
 */
export interface CanParams {
  resource: string
  action: string
}

export interface CanResult {
  can: boolean
  reason?: string
}

const SEGMENT = /^[a-z][a-z0-9_-]*$|^\*$/

export function parsePermission(permission: string): [string, string] {
  const [resource, action, ...rest] = permission.split(":")
  if (!resource || !action || rest.length || !SEGMENT.test(resource) || !SEGMENT.test(action)) {
    throw new Error(`invalid permission ${JSON.stringify(permission)}: expected "resource:action"`)
  }
  return [resource, action]
}

/** True when any granted permission matches; "*" matches any resource or action. */
export function can(granted: readonly string[], { resource, action }: CanParams): CanResult {
  for (const g of granted) {
    const [r, a] = parsePermission(g)
    if ((r === "*" || r === resource) && (a === "*" || a === action)) return { can: true }
  }
  return { can: false, reason: `missing permission ${resource}:${action}` }
}
