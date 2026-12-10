import type {
  FileUploaderConfig,
  FileUploaderVariant,
} from "@/src/shared/components/forms/file-uploader/file-uploader.types"

const MEGABYTES_TO_BYTES = 1024 * 1024

export const DEFAULT_MAX_SIZE_MB = 10

const VARIANT_DEFAULTS = {
  avatar: { accept: ["image/*"], maxFiles: 1 },
  "single-image": { accept: ["image/*"], maxFiles: 1 },
  "multi-image": { accept: ["image/*"], maxFiles: 10 },
  files: { accept: [], maxFiles: 20 },
} satisfies Record<
  FileUploaderVariant,
  { accept: readonly string[]; maxFiles: number }
>

/** Las variantes que muestran un solo archivo: elegir reemplaza al anterior. */
const SINGLE_VARIANTS = ["avatar", "single-image"] satisfies readonly string[]

export function isSingleVariant(variant: FileUploaderVariant): boolean {
  return SINGLE_VARIANTS.includes(variant)
}

/** Resuelve el tipo, el límite de archivos y el tamaño máximo de la variante. */
export function resolveFileUploaderConfig({
  variant,
  accept,
  maxFiles,
  maxSizeMB = DEFAULT_MAX_SIZE_MB,
}: {
  variant: FileUploaderVariant
  accept?: readonly string[]
  maxFiles?: number
  maxSizeMB?: number
}): FileUploaderConfig {
  const defaults = VARIANT_DEFAULTS[variant]
  const resolvedMaxFiles = maxFiles ?? defaults.maxFiles
  const isSingle = isSingleVariant(variant)

  return {
    accept: accept ?? defaults.accept,
    maxFiles: isSingle ? 1 : resolvedMaxFiles,
    maxSizeMB,
    maxSizeBytes: maxSizeMB * MEGABYTES_TO_BYTES,
    isSingle,
    isMultiple: !isSingle && resolvedMaxFiles > 1,
  }
}
