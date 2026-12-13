import { ApiError } from "@/src/config/api-client"

/** Código del back cuando el borrado no cabe en la papelera. */
export const DELETION_TOO_LARGE_CODE = "DELETION_TOO_LARGE"

/**
 * Lo que la persona lee antes de borrar sin vuelta atrás. No menciona el tope:
 * el back no publica su valor.
 */
export const PERMANENT_DELETION_DESCRIPTION =
  "Este borrado supera el límite de la papelera, así que no se puede guardar para restaurarlo después. No se eliminó nada todavía: si continúas, se borra y no se podrá restaurar."

const DELETION_TOO_LARGE_STATUS = 422
const PERMANENT_QUERY = "permanent=true"

/**
 * Un borrado que guarda su snapshot en la papelera, con la marca de definitivo
 * cuando la persona ya confirmó que no quiere poder restaurarlo.
 */
export type DeletionRequest = {
  id: string
  permanent?: boolean
}

/** El título del diálogo, con el registro que se va a borrar. */
export function permanentDeletionTitle(name: string): string {
  return `¿Eliminar “${name}” para siempre?`
}

/** El 422 del tope de la papelera: el borrado hay que pedirlo sin snapshot. */
export function isDeletionTooLarge(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    error.status === DELETION_TOO_LARGE_STATUS &&
    error.code === DELETION_TOO_LARGE_CODE
  )
}

/** La misma ruta de borrado, con la marca de definitivo cuando toca. */
export function deletionPath({
  path,
  permanent,
}: {
  path: string
  permanent?: boolean
}): string {
  if (!permanent) {
    return path
  }

  return `${path}?${PERMANENT_QUERY}`
}

/** Qué hacer con el intento de borrado que acaba de correr. */
export type DeletionAttempt<Deleted> =
  | { kind: "deleted"; deleted: Deleted }
  | { kind: "needs-permanent-confirmation" }
  | { kind: "failed"; error: unknown }

/**
 * Corre el borrado y clasifica el fallo: el tope de la papelera pide la
 * confirmación definitiva; cualquier otro error se avisa tal cual. El segundo
 * intento ya es definitivo, así que no vuelve a pedir confirmación.
 */
export async function attemptDeletion<Deleted>({
  permanent,
  deleteRecord,
}: {
  permanent: boolean
  deleteRecord: (permanent: boolean) => Promise<Deleted>
}): Promise<DeletionAttempt<Deleted>> {
  try {
    return { kind: "deleted", deleted: await deleteRecord(permanent) }
  } catch (error) {
    if (!permanent && isDeletionTooLarge(error)) {
      return { kind: "needs-permanent-confirmation" }
    }
    return { kind: "failed", error }
  }
}
