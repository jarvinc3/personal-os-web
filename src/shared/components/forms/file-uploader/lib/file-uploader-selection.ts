import {
  categorizeFile,
  categoryHasPreview,
  formatFileSize,
  matchesAccept,
} from "./file-uploader-categories"
import { createEntry } from "./file-uploader-items"
import type {
  FileUploaderConfig,
  FileUploaderEntry,
} from "@/src/shared/components/forms/file-uploader/file-uploader.types"

const SINGLE_NOUN = "archivo"
const MULTIPLE_NOUN = "archivos"

export type RejectedFile = {
  readonly message: string
  readonly file: File
}

export type FileSelection = {
  readonly accepted: readonly FileUploaderEntry[]
  readonly rejected: readonly RejectedFile[]
}

type SelectFilesInput = {
  files: readonly File[]
  config: FileUploaderConfig
  /** Cuántos archivos hay ya en la lista, para saber cuántos caben. */
  existingCount: number
  /** Con un uploader, cada archivo nace en cola; sin él, ya está listo. */
  isUploading: boolean
  createId: () => string
  createPreviewUrl: (file: File) => string | null
}

function roomMessage({ limit }: { limit: number }): string {
  const noun = limit === 1 ? SINGLE_NOUN : MULTIPLE_NOUN
  return `Máximo ${limit} ${noun}.`
}

/**
 * Qué archivos entran y por qué se rechaza el resto. Recibe la vista previa ya
 * creada para que la regla no toque el navegador.
 */
export function selectFiles({
  files,
  config,
  existingCount,
  isUploading,
  createId,
  createPreviewUrl,
}: SelectFilesInput): FileSelection {
  const accepted: FileUploaderEntry[] = []
  const rejected: RejectedFile[] = []
  const room = config.isSingle ? 1 : config.maxFiles - existingCount

  for (const file of files) {
    if (accepted.length >= room) {
      rejected.push({ message: roomMessage({ limit: config.maxFiles }), file })
      break
    }
    if (!matchesAccept(file, config.accept)) {
      rejected.push({
        message: `"${file.name}" no es un tipo permitido.`,
        file,
      })
      continue
    }
    if (file.size > config.maxSizeBytes) {
      rejected.push({
        message: `"${file.name}" supera ${formatFileSize(config.maxSizeBytes)}.`,
        file,
      })
      continue
    }
    accepted.push(
      createEntry({
        id: createId(),
        file,
        previewUrl: categoryHasPreview(categorizeFile(file))
          ? createPreviewUrl(file)
          : null,
        isUploading,
      })
    )
  }

  return { accepted, rejected }
}
