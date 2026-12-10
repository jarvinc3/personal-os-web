"use client"

import { useCallback, useEffect, useRef } from "react"

import {
  clampProgress,
  FULL_PROGRESS,
} from "@/src/shared/components/forms/file-uploader/lib/file-uploader-items"
import type {
  FileUploaderEntry,
  FileUploaderStatus,
  FileUploaderUploadHandler,
} from "@/src/shared/components/forms/file-uploader/file-uploader.types"

const UPLOAD_FALLBACK_ERROR = "No se pudo subir el archivo"

export type EntryPatch = {
  readonly status?: FileUploaderStatus
  readonly progress?: number
  readonly error?: string | null
}

type UseUploadRunnerInput = {
  upload?: FileUploaderUploadHandler
  patch: (id: string, changes: EntryPatch) => void
}

/**
 * Corre la subida de un archivo y refleja su avance. El cliente HTTP no informa
 * del progreso: cuando no lo hace, el archivo se queda en «subiendo».
 */
export function useUploadRunner({
  upload,
  patch,
}: UseUploadRunnerInput): (entry: FileUploaderEntry) => Promise<void> {
  const uploadRef = useRef(upload)

  useEffect(() => {
    uploadRef.current = upload
  })

  return useCallback(
    async (entry: FileUploaderEntry) => {
      const handler = uploadRef.current
      const file = entry.file
      if (!handler || !file) {
        return
      }
      patch(entry.id, { status: "uploading", progress: 0 })
      try {
        await handler(file, (percent) => {
          patch(entry.id, { progress: clampProgress(percent) })
        })
        patch(entry.id, { status: "done", progress: FULL_PROGRESS })
      } catch (error) {
        patch(entry.id, {
          status: "error",
          error: error instanceof Error ? error.message : UPLOAD_FALLBACK_ERROR,
        })
      }
    },
    [patch]
  )
}
