"use client"

import type { ChangeEvent, DragEvent, RefObject } from "react"

import { resolveFileUploaderConfig } from "@/src/shared/components/forms/file-uploader/lib/file-uploader-config"
import type {
  FileUploaderConfig,
  FileUploaderEntry,
  FileUploaderProps,
  FileUploaderVariant,
} from "@/src/shared/components/forms/file-uploader/file-uploader.types"
import { useFileDrop } from "./use-file-drop"
import { useFileUploader } from "./use-file-uploader"
import { useStoredFiles } from "./use-stored-files"

type FileUploaderFieldInput = Pick<
  FileUploaderProps,
  | "variant"
  | "accept"
  | "maxFiles"
  | "maxSizeMB"
  | "disabled"
  | "storedFiles"
  | "onRemoveStored"
  | "upload"
  | "onChange"
  | "onError"
> & {
  /** El input oculto vive en el componente; el hook solo lo dispara. */
  inputRef: RefObject<HTMLInputElement | null>
}

type FileDropHandlers = {
  onDragEnter: (event: DragEvent<HTMLElement>) => void
  onDragOver: (event: DragEvent<HTMLElement>) => void
  onDragLeave: (event: DragEvent<HTMLElement>) => void
  onDrop: (event: DragEvent<HTMLElement>) => void
}

type FileUploaderField = {
  variant: FileUploaderVariant
  config: FileUploaderConfig
  entries: readonly FileUploaderEntry[]
  currentEntry: FileUploaderEntry | null
  canRemoveCurrent: boolean
  canRemoveEntry: (entry: FileUploaderEntry) => boolean
  notice: string | null
  dismissNotice: () => void
  isDragging: boolean
  dropHandlers: FileDropHandlers
  openPicker: () => void
  handleInputChange: (event: ChangeEvent<HTMLInputElement>) => void
  removeEntry: (entry: FileUploaderEntry) => void
  removeCurrent: () => void
}

/**
 * Todo lo que mueve una zona de subida: los archivos de esta sesión, los ya
 * guardados, el arrastre y el selector del sistema.
 */
export function useFileUploaderField({
  variant = "files",
  accept,
  maxFiles,
  maxSizeMB,
  disabled = false,
  storedFiles = [],
  onRemoveStored,
  upload,
  onChange,
  onError,
  inputRef,
}: FileUploaderFieldInput): FileUploaderField {
  const config = resolveFileUploaderConfig({
    variant,
    accept,
    maxFiles,
    maxSizeMB,
  })
  const session = useFileUploader({
    config,
    disabled,
    upload,
    onChange,
    onError,
  })
  const stored = useStoredFiles({ storedFiles, onRemoveStored })
  const drop = useFileDrop({ disabled, onFiles: session.addFiles })
  const entries: readonly FileUploaderEntry[] = [
    ...stored.entries,
    ...session.entries,
  ]
  const currentEntry = session.entries[0] ?? stored.entries[0] ?? null

  function openPicker(): void {
    if (!disabled) {
      inputRef.current?.click()
    }
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>): void {
    const files =
      event.target.files === null ? [] : Array.from(event.target.files)
    session.addFiles(files)
    event.target.value = ""
  }

  function removeEntry(entry: FileUploaderEntry): void {
    if (stored.removeStored(entry)) {
      return
    }
    session.remove(entry)
  }

  function removeCurrent(): void {
    if (currentEntry !== null) {
      removeEntry(currentEntry)
    }
  }

  return {
    variant,
    config,
    entries,
    currentEntry,
    canRemoveCurrent: currentEntry !== null && stored.canRemove(currentEntry),
    canRemoveEntry: stored.canRemove,
    notice: session.notice,
    dismissNotice: session.dismissNotice,
    isDragging: drop.isDragging,
    dropHandlers: drop.dropHandlers,
    openPicker,
    handleInputChange,
    removeEntry,
    removeCurrent,
  }
}
