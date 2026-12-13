"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import {
  appendEntries,
  patchEntry,
  removeEntry,
} from "@/src/shared/components/forms/file-uploader/lib/file-uploader-items"
import { selectFiles } from "@/src/shared/components/forms/file-uploader/lib/file-uploader-selection"
import type {
  FileUploaderConfig,
  FileUploaderEntry,
  FileUploaderUploadHandler,
} from "@/src/shared/components/forms/file-uploader/file-uploader.types"
import { useUploadRunner, type EntryPatch } from "./use-upload-runner"

const NOTICE_TIMEOUT_MS = 4000

type UseFileUploaderInput = {
  config: FileUploaderConfig
  disabled: boolean
  upload?: FileUploaderUploadHandler
  onChange?: (entries: readonly FileUploaderEntry[]) => void
  onError?: (message: string, file: File) => void
}

type FileUploaderState = {
  /** Los archivos elegidos en esta sesión; los guardados tienen su propia lista. */
  entries: readonly FileUploaderEntry[]
  notice: string | null
  addFiles: (files: readonly File[]) => void
  /** Avisa de un archivo rechazado antes de llegar a la lista. */
  reject: (message: string, file: File) => void
  remove: (entry: FileUploaderEntry) => void
  dismissNotice: () => void
}

function newEntryId(): string {
  return crypto.randomUUID()
}

function releaseEntryPreview(entry: FileUploaderEntry): void {
  if (entry.file !== null && entry.previewUrl !== null) {
    URL.revokeObjectURL(entry.previewUrl)
  }
}

/** Valida, crea la vista previa y corre la subida de lo que se elige. */
export function useFileUploader({
  config,
  disabled,
  upload,
  onChange,
  onError,
}: UseFileUploaderInput): FileUploaderState {
  const [entries, setEntries] = useState<readonly FileUploaderEntry[]>([])
  const [notice, setNotice] = useState<string | null>(null)
  const entriesRef = useRef<readonly FileUploaderEntry[]>([])
  const callbacks = useRef({ onChange, onError })

  useEffect(() => {
    callbacks.current = { onChange, onError }
  })

  const commit = useCallback((next: readonly FileUploaderEntry[]) => {
    entriesRef.current = next
    setEntries(next)
    callbacks.current.onChange?.(next)
  }, [])

  const patch = useCallback(
    (id: string, changes: EntryPatch) => {
      commit(patchEntry({ entries: entriesRef.current, id, patch: changes }))
    },
    [commit]
  )

  const runUpload = useUploadRunner({ upload, patch })

  const reportError = useCallback((message: string, file: File) => {
    setNotice(message)
    callbacks.current.onError?.(message, file)
  }, [])

  useEffect(() => {
    if (notice === null) {
      return
    }
    const timer = window.setTimeout(() => setNotice(null), NOTICE_TIMEOUT_MS)
    return () => window.clearTimeout(timer)
  }, [notice])

  useEffect(() => {
    return () => {
      entriesRef.current.forEach(releaseEntryPreview)
    }
  }, [])

  const addFiles = useCallback(
    (incoming: readonly File[]) => {
      if (disabled || incoming.length === 0) {
        return
      }
      const previous = entriesRef.current
      const selection = selectFiles({
        files: incoming,
        config,
        existingCount: previous.length,
        isUploading: Boolean(upload),
        createId: newEntryId,
        createPreviewUrl: (file) => URL.createObjectURL(file),
      })
      selection.rejected.forEach((rejection) => {
        reportError(rejection.message, rejection.file)
      })
      if (selection.accepted.length === 0) {
        return
      }
      if (config.isSingle) {
        previous.forEach(releaseEntryPreview)
      }
      commit(
        config.isSingle
          ? selection.accepted
          : appendEntries({
              entries: previous,
              incoming: selection.accepted,
              limit: config.maxFiles,
            })
      )
      selection.accepted.forEach((entry) => {
        void runUpload(entry)
      })
    },
    [commit, config, disabled, reportError, runUpload, upload]
  )

  const remove = useCallback(
    (entry: FileUploaderEntry) => {
      releaseEntryPreview(entry)
      commit(removeEntry(entriesRef.current, entry.id))
    },
    [commit]
  )

  const dismissNotice = useCallback(() => setNotice(null), [])

  return {
    entries,
    notice,
    addFiles,
    reject: reportError,
    remove,
    dismissNotice,
  }
}
