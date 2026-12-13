import type { FileUploaderCategory } from "@/src/shared/components/forms/file-uploader/file-uploader.types"

const DOCUMENT_TYPE_PATTERN =
  /word|excel|spreadsheet|presentation|opendocument|^text\//

const EXTENSION_CATEGORIES: Readonly<Record<string, FileUploaderCategory>> = {
  png: "image",
  jpg: "image",
  jpeg: "image",
  webp: "image",
  gif: "image",
  avif: "image",
  svg: "image",
  heic: "image",
  mp4: "video",
  mov: "video",
  webm: "video",
  m4v: "video",
  mp3: "audio",
  wav: "audio",
  m4a: "audio",
  ogg: "audio",
  pdf: "pdf",
  doc: "document",
  docx: "document",
  xls: "document",
  xlsx: "document",
  csv: "document",
  txt: "document",
  odt: "document",
  ods: "document",
}

/** La familia de un archivo como se lee en la lista y en su ficha. */
const CATEGORY_LABELS = {
  image: "Imagen",
  video: "Video",
  audio: "Audio",
  pdf: "PDF",
  document: "Documento",
  other: "Archivo",
} satisfies Record<FileUploaderCategory, string>

export function fileUploaderCategoryLabel(
  category: FileUploaderCategory
): string {
  return CATEGORY_LABELS[category]
}

const ACCEPT_LABELS: Readonly<Record<string, string>> = {
  "image/*": "Imágenes",
  "video/*": "Videos",
  "audio/*": "Audio",
  "application/pdf": "PDF",
}

const BYTE_UNITS = ["KB", "MB", "GB"] as const

type FileSignature = {
  readonly name: string
  readonly type: string
}

/** La familia de un archivo por su mime; sin mime, por su extensión. */
export function categorizeFile(file: FileSignature): FileUploaderCategory {
  const { type } = file
  if (type.startsWith("image/")) {
    return "image"
  }
  if (type.startsWith("video/")) {
    return "video"
  }
  if (type.startsWith("audio/")) {
    return "audio"
  }
  if (type === "application/pdf") {
    return "pdf"
  }
  if (DOCUMENT_TYPE_PATTERN.test(type)) {
    return "document"
  }
  const extension = file.name.split(".").pop()?.toLowerCase() ?? ""
  return EXTENSION_CATEGORIES[extension] ?? "other"
}

/** Solo una imagen o un audio se pueden ver antes de subirse. */
export function categoryHasPreview(category: FileUploaderCategory): boolean {
  return category === "image" || category === "audio"
}

/** ¿El archivo entra en alguna de las reglas del `accept`? */
export function matchesAccept(
  file: FileSignature,
  rules: readonly string[]
): boolean {
  if (rules.length === 0) {
    return true
  }
  const name = file.name.toLowerCase()
  return rules.some((rawRule) => {
    const rule = rawRule.toLowerCase()
    if (rule.startsWith(".")) {
      return name.endsWith(rule)
    }
    if (rule.endsWith("/*")) {
      return file.type.startsWith(rule.slice(0, -1))
    }
    return file.type === rule
  })
}

/** Texto que resume los tipos aceptados, para la pista por defecto. */
export function describeAccept(rules: readonly string[]): string {
  if (rules.length === 0) {
    return "Cualquier tipo"
  }
  return rules
    .map((rule) => ACCEPT_LABELS[rule] ?? rule.replace(/^\./, "").toUpperCase())
    .join(", ")
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`
  }
  let value = bytes / 1024
  let unitIndex = 0
  while (value >= 1024 && unitIndex < BYTE_UNITS.length - 1) {
    value /= 1024
    unitIndex += 1
  }
  return `${value.toFixed(1)} ${BYTE_UNITS[unitIndex]}`
}

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return "0:00"
  }
  const total = Math.floor(seconds)
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`
}

/**
 * Alturas de las barras del audio. La misma semilla da siempre la misma onda,
 * así una lista que se vuelve a pintar no cambia de forma.
 */
export function audioWaveBars(seed: string, count: number): readonly number[] {
  let hash = 7
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) >>> 0
  }
  return Array.from({ length: count }, () => {
    hash = (hash * 1664525 + 1013904223) >>> 0
    return 30 + ((hash >>> 8) % 70)
  })
}
