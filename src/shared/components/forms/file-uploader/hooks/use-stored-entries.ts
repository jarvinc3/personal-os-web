"use client"

import { useCallback } from "react"

import {
  entryIsStored,
  storedEntries,
  storedEntryId,
} from "@/src/shared/components/forms/file-uploader/lib/file-uploader-items"
import type {
  FileUploaderEntry,
  FileUploaderStoredFile,
} from "@/src/shared/components/forms/file-uploader/file-uploader.types"

type UseStoredEntriesInput = {
  storedFiles: readonly FileUploaderStoredFile[]
  onRemoveStored?: (file: FileUploaderStoredFile) => void
}

type StoredEntriesState = {
  /** Los archivos que ya están en el servidor, como elementos de la lista. */
  stored: readonly FileUploaderEntry[]
  canRemove: (entry: FileUploaderEntry) => boolean
  /** Quita un archivo guardado; devuelve `false` si el elemento era local. */
  removeStored: (entry: FileUploaderEntry) => boolean
}

/**
 * Los archivos guardados no viven en el estado del componente: se pintan desde
 * las props y quitarlos es una decisión de quien lo usa, que puede no tener
 * endpoint para hacerlo.
 */
export function useStoredEntries({
  storedFiles,
  onRemoveStored,
}: UseStoredEntriesInput): StoredEntriesState {
  const canRemove = useCallback(
    (entry: FileUploaderEntry) =>
      !entryIsStored(entry) || onRemoveStored !== undefined,
    [onRemoveStored]
  )

  const removeStored = useCallback(
    (entry: FileUploaderEntry) => {
      if (!entryIsStored(entry)) {
        return false
      }
      const match = storedFiles.find(
        (file) => storedEntryId(file.url) === entry.id
      )
      if (match) {
        onRemoveStored?.(match)
      }
      return true
    },
    [onRemoveStored, storedFiles]
  )

  return { stored: storedEntries(storedFiles), canRemove, removeStored }
}
