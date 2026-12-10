/** Variantes de la zona de subida. Cada una decide cuántos archivos caben. */
export const FILE_UPLOADER_VARIANTS = [
  "avatar",
  "single-image",
  "multi-image",
  "files",
] as const

export type FileUploaderVariant = (typeof FILE_UPLOADER_VARIANTS)[number]

/** Familia de un archivo, para su icono y su vista previa. */
export const FILE_UPLOADER_CATEGORIES = [
  "image",
  "video",
  "audio",
  "pdf",
  "document",
  "other",
] as const

export type FileUploaderCategory = (typeof FILE_UPLOADER_CATEGORIES)[number]

/** Estados de un archivo dentro de la lista. */
export const FILE_UPLOADER_STATUSES = [
  "queued",
  "uploading",
  "done",
  "error",
] as const

export type FileUploaderStatus = (typeof FILE_UPLOADER_STATUSES)[number]

/**
 * Un archivo de la lista. `file` es `null` cuando el archivo ya está guardado:
 * la vista previa sale de `previewUrl` y quitarlo lo decide quien lo usa.
 */
export type FileUploaderEntry = {
  readonly id: string
  readonly name: string
  readonly size: number | null
  readonly category: FileUploaderCategory
  readonly previewUrl: string | null
  readonly status: FileUploaderStatus
  readonly progress: number
  readonly error: string | null
  readonly file: File | null
}

/** Un archivo que ya vive en el servidor y se pinta como un elemento más. */
export type FileUploaderStoredFile = {
  readonly name: string
  readonly url: string
  readonly category?: FileUploaderCategory
  readonly size?: number
}

/**
 * Sube un archivo. `onProgress` informa de 0 a 100; un cliente que no conoce el
 * avance simplemente no lo llama y la lista muestra «subiendo».
 */
export type FileUploaderUploadHandler = (
  file: File,
  onProgress: (percent: number) => void
) => Promise<void>

export type FileUploaderProps = {
  variant?: FileUploaderVariant
  /** `"image/*"`, `"application/pdf"`, `".docx"`… Vacío = cualquier tipo. */
  accept?: readonly string[]
  maxFiles?: number
  maxSizeMB?: number
  disabled?: boolean
  label?: string
  hint?: string
  /** Archivos ya guardados, para los formularios de edición. */
  storedFiles?: readonly FileUploaderStoredFile[]
  /** Sin este callback, un archivo guardado no ofrece quitarlo. */
  onRemoveStored?: (file: FileUploaderStoredFile) => void
  upload?: FileUploaderUploadHandler
  onChange?: (entries: readonly FileUploaderEntry[]) => void
  onError?: (message: string, file: File) => void
  /** En móvil abre la cámara directamente. */
  capture?: "user" | "environment"
  className?: string
}

export type FileUploaderConfig = {
  readonly accept: readonly string[]
  readonly maxFiles: number
  readonly maxSizeMB: number
  readonly maxSizeBytes: number
  readonly isSingle: boolean
  readonly isMultiple: boolean
}
