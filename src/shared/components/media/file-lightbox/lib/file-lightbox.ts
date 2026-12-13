import type { SlideImage } from "yet-another-react-lightbox"

import type { FileLightboxDocumentSlide } from "@/src/shared/components/media/file-lightbox/file-lightbox-slide"

/** Un archivo de la galería: la imagen o, si no lo es, su ficha. */
export type FileLightboxItem = {
  readonly id: string
  readonly name: string
  /** Solo una imagen tiene URL; un archivo enseña su ficha, sin zoom. */
  readonly url: string | null
  /** La familia del archivo, que se escribe en su ficha: «PDF», «Audio»… */
  readonly fileLabel: string
}

export type FileLightboxSlide = SlideImage | FileLightboxDocumentSlide

const DOCUMENT_SLIDE_TYPE = "file-document"

/** Dónde está el archivo dentro de la galería; -1 si ya no está. */
export function fileLightboxItemIndex(
  items: readonly FileLightboxItem[],
  id: string
): number {
  return items.findIndex((item) => item.id === id)
}

/** Con un solo archivo no hay a dónde pasar: no se navega. */
export function canNavigateFileLightbox(
  items: readonly FileLightboxItem[]
): boolean {
  return items.length > 1
}

/** Las diapositivas de la galería, en el orden de los archivos. */
export function fileLightboxSlides(
  items: readonly FileLightboxItem[]
): readonly FileLightboxSlide[] {
  return items.map((item) => {
    if (item.url === null) {
      return {
        type: DOCUMENT_SLIDE_TYPE,
        name: item.name,
        fileLabel: item.fileLabel,
      }
    }
    return { type: "image", src: item.url, alt: item.name }
  })
}
