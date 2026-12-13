import type { FileLightboxItem } from "@/src/shared/components/media/file-lightbox"
import { fileUploaderCategoryLabel } from "./file-uploader-categories"
import type { FileUploaderEntry } from "@/src/shared/components/forms/file-uploader/file-uploader.types"

/**
 * Los archivos de la zona, listos para la galería a pantalla completa. Solo la
 * imagen lleva URL: un documento o un audio enseñan su ficha, sin zoom.
 */
export function fileUploaderLightboxItems(
  entries: readonly FileUploaderEntry[]
): readonly FileLightboxItem[] {
  return entries.map((entry) => ({
    id: entry.id,
    name: entry.name,
    url: entry.category === "image" ? entry.previewUrl : null,
    fileLabel: fileUploaderCategoryLabel(entry.category),
  }))
}
