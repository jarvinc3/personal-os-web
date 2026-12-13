import type { GenericSlide } from "yet-another-react-lightbox"

/** La diapositiva de un archivo que no es imagen: su ficha, sin zoom. */
export type FileLightboxDocumentSlide = GenericSlide & {
  readonly type: "file-document"
  readonly name: string
  readonly fileLabel: string
}

declare module "yet-another-react-lightbox" {
  interface SlideTypes {
    "file-document": FileLightboxDocumentSlide
  }
}
