"use client"

import type { RecordRemovalDialog } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import { useState } from "react"

type UsePermanentDeletionOptions = {
  /**
   * Repite el borrado sin papelera y corre el camino de éxito de la pantalla.
   * No lanza: si el reintento falla, ya muestra su propio aviso.
   */
  onConfirm: () => Promise<void>
}

/**
 * El estado del paso extra cuando un borrado no cabe en la papelera: espera la
 * confirmación de la persona y, si acepta, corre el reintento definitivo.
 * Cancelar cierra el diálogo y no borra nada.
 */
export function usePermanentDeletion({
  onConfirm,
}: UsePermanentDeletionOptions) {
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)

  async function confirm(): Promise<void> {
    setPending(true)
    try {
      await onConfirm()
    } finally {
      setPending(false)
      setOpen(false)
    }
  }

  const dialog: RecordRemovalDialog = {
    open,
    onOpenChange: setOpen,
    pending,
    onConfirm: () => void confirm(),
  }

  return {
    dialog,
    /** El 422 del tope ya se reconoció: pide la confirmación definitiva. */
    requestConfirmation: () => setOpen(true),
  }
}
