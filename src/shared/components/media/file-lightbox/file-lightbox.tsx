"use client"

import Lightbox from "yet-another-react-lightbox"
import Zoom from "yet-another-react-lightbox/plugins/zoom"
import "yet-another-react-lightbox/styles.css"

import { FileLightboxDocument } from "./file-lightbox-document"
import { FILE_LIGHTBOX_DOCUMENT_SLIDE } from "./file-lightbox-slide"
import {
  fileLightboxItemIndex,
  fileLightboxSlides,
  type FileLightboxItem,
} from "./lib/file-lightbox"

/** La vista ocupa la pantalla: se monta al final del documento y tapa la hoja que la abre. */
function lightboxRoot(): Element | null {
  return typeof document === "undefined" ? null : document.body
}

const LIGHTBOX_LABELS = {
  Close: "Cerrar",
  Next: "Siguiente",
  Previous: "Anterior",
  Lightbox: "Vista previa del archivo",
  "Photo gallery": "Archivos subidos",
  Carousel: "Carrusel de archivos",
  Slide: "Archivo",
  "Zoom in": "Acercar",
  "Zoom out": "Alejar",
}

/** El aspecto sigue los tokens del tema: sirve en claro y en oscuro. */
const LIGHTBOX_STYLES = {
  container: {
    backgroundColor: "var(--background)",
    color: "var(--foreground)",
  },
  button: { color: "var(--foreground)", filter: "none" },
  icon: { color: "var(--foreground)" },
}

export type FileLightboxProps = {
  items: readonly FileLightboxItem[]
  /** El archivo abierto; `null` deja la vista cerrada. */
  openId: string | null
  onClose: () => void
}

/**
 * Visor a pantalla completa de los archivos subidos: pasa de uno a otro
 * deslizando o con las flechas, amplía la imagen con el pellizco o el doble
 * toque y cierra con la X, la tecla Escape o arrastrando hacia abajo.
 */
export function FileLightbox({ items, openId, onClose }: FileLightboxProps) {
  const openIndex =
    openId === null ? null : fileLightboxItemIndex(items, openId)
  const isOpen = openIndex !== null && openIndex >= 0

  return (
    <Lightbox
      open={isOpen}
      index={isOpen ? openIndex : 0}
      close={onClose}
      slides={fileLightboxSlides(items)}
      plugins={[Zoom]}
      labels={LIGHTBOX_LABELS}
      styles={LIGHTBOX_STYLES}
      portal={{ root: lightboxRoot }}
      carousel={{ finite: true }}
      render={{
        slide: ({ slide }) =>
          slide.type === FILE_LIGHTBOX_DOCUMENT_SLIDE ? (
            <FileLightboxDocument slide={slide} />
          ) : undefined,
      }}
    />
  )
}
