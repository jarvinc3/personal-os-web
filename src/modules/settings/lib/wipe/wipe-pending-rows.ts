import { ApiError } from "@/src/config/api-client"
import type { PendingDataWipeBranch } from "@/src/modules/settings/lib/wipe/pending-data-wipe"
import { branchesOf } from "@/src/modules/settings/lib/wipe/wipe-branch-selection"
import type { DataAppBranches } from "@/src/modules/settings/types/wipe.types"

/** 409 del vaciado: los conteos cambiaron desde que se armó la selección. */
export function isWipeCountsChangedError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 409
}

/**
 * Filas del diálogo de confirmación. El conteo vivo manda: después de un 409 la
 * lista muestra lo que se va a borrar hoy y la confirmación vuelve a coincidir
 * con el servidor.
 */
export function pendingWipeRows({
  branches,
  groups,
}: {
  branches: readonly PendingDataWipeBranch[]
  groups: readonly DataAppBranches[]
}): PendingDataWipeBranch[] {
  const counts = new Map(
    branchesOf(groups).map((branch) => [branch.id, branch.count])
  )

  return branches.map((branch) => ({
    ...branch,
    count: counts.get(branch.id) ?? branch.count,
  }))
}
