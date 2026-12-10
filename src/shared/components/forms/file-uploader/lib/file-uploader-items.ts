import { categorizeFile, categoryHasPreview } from "./file-uploader-categories"
import type {
  FileUploaderEntry,
  FileUploaderStoredFile,
  FileUploaderStatus,
} from "@/src/shared/components/forms/file-uploader/file-uploader.types"

export const EMPTY_PROGRESS = 0
export const FULL_PROGRESS = 100

const STORED_ID_PREFIX = "stored:"

/** Id estable de un archivo guardado: sale de su URL y sobrevive a un repintado. */
export function storedEntryId(url: string): string {
  return `${STORED_ID_PREFIX}${url}`
}

/** Un archivo guardado no se quita de la lista local: lo quita quien lo usa. */
export function entryIsStored(entry: FileUploaderEntry): boolean {
  return entry.id.startsWith(STORED_ID_PREFIX)
}

type EntryPatch = {
  readonly status?: FileUploaderStatus
  readonly progress?: number
  readonly error?: string | null
}

/** Recorta un porcentaje al rango que entiende la barra. */
export function clampProgress(value: number): number {
  return Math.min(FULL_PROGRESS, Math.max(EMPTY_PROGRESS, value))
}

/** Los archivos guardados se leen igual que los recién elegidos. */
export function storedEntries(
  files: readonly FileUploaderStoredFile[]
): readonly FileUploaderEntry[] {
  return files.map((file) => {
    const category =
      file.category ?? categorizeFile({ name: file.name, type: "" })
    return {
      id: storedEntryId(file.url),
      name: file.name,
      size: file.size ?? null,
      category,
      previewUrl: categoryHasPreview(category) ? file.url : null,
      status: "done",
      progress: FULL_PROGRESS,
      error: null,
      file: null,
    }
  })
}

/** Un archivo elegido en esta sesión, con la vista previa que ya se creó. */
export function createEntry({
  id,
  file,
  previewUrl,
  isUploading,
}: {
  id: string
  file: File
  previewUrl: string | null
  isUploading: boolean
}): FileUploaderEntry {
  return {
    id,
    name: file.name,
    size: file.size,
    category: categorizeFile(file),
    previewUrl,
    status: isUploading ? "queued" : "done",
    progress: isUploading ? EMPTY_PROGRESS : FULL_PROGRESS,
    error: null,
    file,
  }
}

export function appendEntries({
  entries,
  incoming,
  limit,
}: {
  entries: readonly FileUploaderEntry[]
  incoming: readonly FileUploaderEntry[]
  limit: number
}): readonly FileUploaderEntry[] {
  return [...entries, ...incoming].slice(0, limit)
}

export function removeEntry(
  entries: readonly FileUploaderEntry[],
  id: string
): readonly FileUploaderEntry[] {
  return entries.filter((entry) => entry.id !== id)
}

export function patchEntry({
  entries,
  id,
  patch,
}: {
  entries: readonly FileUploaderEntry[]
  id: string
  patch: EntryPatch
}): readonly FileUploaderEntry[] {
  return entries.map((entry) => {
    if (entry.id !== id) {
      return entry
    }
    return {
      ...entry,
      ...patch,
      progress: clampProgress(patch.progress ?? entry.progress),
    }
  })
}

export type EntryGroups = {
  readonly images: readonly FileUploaderEntry[]
  readonly media: readonly FileUploaderEntry[]
  readonly documents: readonly FileUploaderEntry[]
}

/** La variante `files` separa lo que se ve en cuadrícula de lo que va en lista. */
export function groupEntries(
  entries: readonly FileUploaderEntry[]
): EntryGroups {
  const images = entries.filter((entry) => entry.category === "image")
  const media = entries.filter(
    (entry) => entry.category === "audio" || entry.category === "video"
  )
  const documents = entries.filter(
    (entry) =>
      entry.category === "pdf" ||
      entry.category === "document" ||
      entry.category === "other"
  )
  return { images, media, documents }
}

/** El archivo que un formulario manda al API, si hay uno elegido. */
export function selectedFile(
  entries: readonly FileUploaderEntry[]
): File | null {
  return entries.find((entry) => entry.file !== null)?.file ?? null
}

/** En cola o subiendo: el archivo todavía no terminó. */
export function entryIsBusy(entry: FileUploaderEntry): boolean {
  return entry.status === "uploading" || entry.status === "queued"
}
