export type KnowledgeAdminStatus =
  "loading" | "forbidden" | "error" | "empty" | "list"

type KnowledgeAdminStatusInput = {
  rolePending: boolean
  roleSuccess: boolean
  roleError: boolean
  isAdmin: boolean
  queuePending: boolean
  queueError: boolean
  queueForbidden: boolean
  groupCount: number
}

/** Which state the knowledge admin queue shows, in the order it resolves. */
export function resolveKnowledgeAdminStatus({
  rolePending,
  roleSuccess,
  roleError,
  isAdmin,
  queuePending,
  queueError,
  queueForbidden,
  groupCount,
}: KnowledgeAdminStatusInput): KnowledgeAdminStatus {
  if (rolePending || (isAdmin && queuePending)) {
    return "loading"
  }
  if ((roleSuccess && !isAdmin) || queueForbidden) {
    return "forbidden"
  }
  if (roleError || queueError) {
    return "error"
  }
  if (groupCount === 0) {
    return "empty"
  }
  return "list"
}
