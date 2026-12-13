import type { GenericSlide } from "yet-another-react-lightbox"

/** El tipo de diapositiva de un archivo que no es imagen. */
export const FILE_LIGHTBOX_DOCUMENT_SLIDE = "file-document"

/** La diapositiva de un archivo que no es imagen: su ficha, sin zoom. */
export type FileLightboxDocumentSlide = GenericSlide & {
  readonly type: typeof FILE_LIGHTBOX_DOCUMENT_SLIDE
  readonly name: string
  readonly fileLabel: string
}

declare module "yet-another-react-lightbox" {
  interface SlideTypes {
    "file-document": FileLightboxDocumentSlide
  }
}
