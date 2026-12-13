"use client"

import {
  useState,
  type ChangeEvent,
  type DragEvent,
  type RefObject,
} from "react"

import type { AvatarCropPhoto } from "@/src/shared/components/media/avatar-crop"
import { resolveFileUploaderConfig } from "@/src/shared/components/forms/file-uploader/lib/file-uploader-config"
import type {
  FileUploaderConfig,
  FileUploaderEntry,
  FileUploaderProps,
  FileUploaderVariant,
} from "@/src/shared/components/forms/file-uploader/file-uploader.types"
import { useAvatarCropFlow } from "./use-avatar-crop-flow"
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
  /** La foto elegida para el avatar, esperando a que la encuadren. */
  pendingPhoto: AvatarCropPhoto | null
  confirmCrop: (croppedPhoto: File) => void
  cancelCrop: () => void
  /** El archivo que se está mirando a pantalla completa. */
  previewId: string | null
  openPreview: (entry: FileUploaderEntry) => void
  closePreview: () => void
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
  const [previewId, setPreviewId] = useState<string | null>(null)
  const crop = useAvatarCropFlow({
    variant,
    config,
    addFiles: session.addFiles,
    reject: session.reject,
  })

  const drop = useFileDrop({ disabled, onFiles: crop.addFiles })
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
    crop.addFiles(files)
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

  function openPreview(entry: FileUploaderEntry): void {
    setPreviewId(entry.id)
  }

  function closePreview(): void {
    setPreviewId(null)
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
    pendingPhoto: crop.pendingPhoto,
    confirmCrop: crop.confirmCrop,
    cancelCrop: crop.cancelCrop,
    previewId,
    openPreview,
    closePreview,
  }
}
