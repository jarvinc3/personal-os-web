"use client"

import { attemptDeletion } from "@/src/modules/finance/shared/lib/query/permanent-deletion"
import { usePermanentDeletion } from "@/src/modules/finance/shared/hooks/deletion/use-permanent-deletion"

type RecordDeletionOptions<Deleted> = {
  /** Cierra el diálogo de eliminación antes de pedir la confirmación definitiva. */
  closeDeleteDialog: () => void
  /** Borra el registro; con `permanent` lo hace sin snapshot en la papelera. */
  deleteRecord: (permanent: boolean) => Promise<Deleted>
  /** Corre solo con el borrado hecho. `permanent` dice si quedó en la papelera. */
  onDeleted: (deleted: Deleted, permanent: boolean) => void | Promise<void>
  onError: (error: unknown) => void
}

/**
 * El borrado de una entidad de Finanzas con su salida cuando la papelera lo
 * rechaza por tamaño: pide confirmación y repite el mismo borrado sin snapshot.
 * Cancelar no borra nada.
 */
export function useRecordDeletion<Deleted>({
  closeDeleteDialog,
  deleteRecord,
  onDeleted,
  onError,
}: RecordDeletionOptions<Deleted>) {
  const permanentDeletion = usePermanentDeletion({
    onConfirm: () => runDeletion(true),
  })

  async function runDeletion(permanent: boolean): Promise<void> {
    const attempt = await attemptDeletion({ permanent, deleteRecord })

    if (attempt.kind === "failed") {
      onError(attempt.error)
      return
    }

    if (attempt.kind === "needs-permanent-confirmation") {
      closeDeleteDialog()
      permanentDeletion.requestConfirmation()
      return
    }

    try {
      await onDeleted(attempt.deleted, permanent)
    } catch (error) {
      // El registro ya está borrado: un fallo al refrescar o navegar se avisa,
      // no se deja como promesa rechazada sin dueño.
      onError(error)
    }
  }

  return {
    /** La persona confirmó el diálogo normal: primer intento, con papelera. */
    confirmDelete: () => void runDeletion(false),
    /** El diálogo del límite, listo para `PermanentDeletionDialog`. */
    permanentDialog: permanentDeletion.dialog,
  }
}
