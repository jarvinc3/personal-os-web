"use client"

import { useAuthGuard } from "@/src/modules/auth"
import { useDataBranches } from "@/src/modules/settings/hooks/use-data-branches"
import {
  useWipeUserData,
  type WipeRequest,
} from "@/src/modules/settings/hooks/use-wipe-user-data"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import { formatBranchCount } from "@/src/modules/settings/lib/wipe/wipe-branches"
import {
  clearPendingDataWipe,
  readPendingDataWipe,
  type PendingDataWipe,
  type PendingDataWipeBranch,
} from "@/src/modules/settings/lib/wipe/pending-data-wipe"
import {
  isWipeCountsChangedError,
  pendingWipeRows,
} from "@/src/modules/settings/lib/wipe/wipe-pending-rows"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/src/shared/components/ui/alert-dialog"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { Trash2Icon, XIcon } from "lucide-react"
import { useMemo, useState } from "react"

/** Lo que se pide al API, con los conteos que la persona acaba de ver. */
function wipeRequestFor(
  pendingWipe: PendingDataWipe,
  rows: readonly PendingDataWipeBranch[]
): WipeRequest {
  return {
    branches: rows.map((row) => row.id),
    expectedCounts: Object.fromEntries(rows.map((row) => [row.id, row.count])),
    ...(pendingWipe.balanceInstitutionId
      ? { balanceInstitutionId: pendingWipe.balanceInstitutionId }
      : {}),
    branchLabels: Object.fromEntries(rows.map((row) => [row.id, row.label])),
  }
}

export function PendingDataWipeHandler() {
  const { isAuthenticated } = useAuthGuard()
  const { wipeAfterReauth } = useWipeUserData()
  const formatLocale = useFormatLocale()
  const [dismissed, setDismissed] = useState(false)
  const [pendingWipe] = useState(() => readPendingDataWipe())
  // Los conteos del servidor alimentan la lista: si cambian, se ve lo que se va
  // a borrar ahora y la confirmación vuelve a coincidir.
  const branchesQuery = useDataBranches(isAuthenticated && pendingWipe !== null)
  const rows = useMemo(
    () =>
      pendingWipe
        ? pendingWipeRows({
            branches: pendingWipe.branches,
            groups: branchesQuery.data ?? [],
          })
        : [],
    [pendingWipe, branchesQuery.data]
  )
  const countsChanged = isWipeCountsChangedError(wipeAfterReauth.error)

  const confirmOpen = isAuthenticated && pendingWipe !== null && !dismissed

  const handleCancel = () => {
    clearPendingDataWipe()
    setDismissed(true)
  }

  const handleConfirm = () => {
    if (!pendingWipe || rows.length === 0) {
      return
    }
    wipeAfterReauth.mutate(wipeRequestFor(pendingWipe, rows), {
      // El pendiente se guarda hasta el final: con los conteos cambiados el
      // diálogo sigue abierto y se confirma otra vez sin empezar de cero.
      onSuccess: () => {
        clearPendingDataWipe()
        setDismissed(true)
      },
      onError: (error) => {
        if (isWipeCountsChangedError(error)) {
          return
        }
        clearPendingDataWipe()
        setDismissed(true)
      },
    })
  }

  return (
    <AlertDialog
      open={confirmOpen}
      onOpenChange={(open) => {
        if (!open && !wipeAfterReauth.isPending) {
          handleCancel()
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive">
            <Trash2Icon aria-hidden="true" />
          </AlertDialogMedia>
          <AlertDialogTitle>¿Vaciar los datos seleccionados?</AlertDialogTitle>
          <AlertDialogDescription>
            Confirmaste tu identidad con Google. Esto no se puede deshacer. Se
            vaciarán:
          </AlertDialogDescription>
        </AlertDialogHeader>
        <ul className="flex max-h-60 flex-col gap-2 overflow-y-auto pr-1">
          {rows.map((row) => (
            <li key={row.id} className="text-sm text-muted-foreground">
              • {row.label} ·{" "}
              {formatBranchCount({
                branchId: row.id,
                count: row.count,
                locale: formatLocale,
              })}
            </li>
          ))}
        </ul>
        {countsChanged ? (
          <p className="text-xs text-muted-foreground" role="status">
            Los conteos cambiaron. Esta es la lista nueva: revisa cuánto se
            borrará y confirma otra vez.
          </p>
        ) : null}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={wipeAfterReauth.isPending}>
            <XIcon className="size-4 shrink-0" aria-hidden="true" />
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={wipeAfterReauth.isPending}
            onClick={handleConfirm}
          >
            {wipeAfterReauth.isPending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <Trash2Icon className="size-4 shrink-0" aria-hidden="true" />
            )}
            {wipeAfterReauth.isPending ? "Vaciando..." : "Vaciar datos"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
