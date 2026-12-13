import { useState } from "react"
import { EyeIcon } from "lucide-react"

import {
  FileLightbox,
  type FileLightboxItem,
} from "@/src/shared/components/media/file-lightbox"
import { Button } from "@/src/shared/components/ui/button"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

/** Fotos de ejemplo: SVG en línea, sin red ni archivos del usuario. */
const PORTADA_URL = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><rect width="800" height="600" fill="#0f766e"/><circle cx="560" cy="160" r="90" fill="#f0c27b"/><rect y="440" width="800" height="160" fill="#0b4f4a"/></svg>`
)}`

const COMPROBANTE_URL = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800"><rect width="600" height="800" fill="#e6e2d3"/><rect x="60" y="80" width="480" height="24" rx="12" fill="#b9b19a"/><rect x="60" y="140" width="360" height="16" rx="8" fill="#cfc9b8"/><rect x="60" y="200" width="420" height="16" rx="8" fill="#cfc9b8"/><rect x="60" y="300" width="480" height="300" rx="24" fill="#f7f4ec"/></svg>`
)}`

const PORTADA: FileLightboxItem = {
  id: "portada",
  name: "portada.png",
  url: PORTADA_URL,
  fileLabel: "Imagen",
}

const COMPROBANTE: FileLightboxItem = {
  id: "comprobante",
  name: "comprobante.png",
  url: COMPROBANTE_URL,
  fileLabel: "Imagen",
}

const ESTADO_DE_CUENTA: FileLightboxItem = {
  id: "estado-de-cuenta",
  name: "estado-de-cuenta.pdf",
  url: null,
  fileLabel: "PDF",
}

type FileLightboxDemoProps = {
  items: readonly FileLightboxItem[]
}

/** El visor real: cada botón abre la galería en ese archivo. */
function FileLightboxDemo({ items }: FileLightboxDemoProps) {
  const [openId, setOpenId] = useState<string | null>(null)

  return (
    <div className="flex flex-wrap items-center gap-2">
      {items.map((item) => (
        <Button
          key={item.id}
          variant="outline"
          onClick={() => setOpenId(item.id)}
        >
          <EyeIcon aria-hidden="true" />
          {item.name}
        </Button>
      ))}

      <FileLightbox
        items={items}
        openId={openId}
        onClose={() => setOpenId(null)}
      />
    </div>
  )
}

export const fileLightboxDemos: readonly GalleryDemoItem[] = [
  {
    label: "Una imagen a pantalla completa",
    code: `
<FileLightbox
  items={[{ id: "portada", name: "portada.png", url: PORTADA_URL, fileLabel: "Imagen" }]}
  openId={openId}
  onClose={() => setOpenId(null)}
/>
`,
    node: <FileLightboxDemo items={[PORTADA]} />,
  },
  {
    label: "Pasar de un archivo a otro",
    code: `
<FileLightbox
  items={[
    { id: "portada", name: "portada.png", url: PORTADA_URL, fileLabel: "Imagen" },
    { id: "comprobante", name: "comprobante.png", url: COMPROBANTE_URL, fileLabel: "Imagen" },
    { id: "estado", name: "estado-de-cuenta.pdf", url: null, fileLabel: "PDF" },
  ]}
  openId={openId}
  onClose={() => setOpenId(null)}
/>
`,
    node: <FileLightboxDemo items={[PORTADA, COMPROBANTE, ESTADO_DE_CUENTA]} />,
  },
]

export const fileLightboxVariantDemos: GalleryVariantGroupDemos = {
  slides: [
    { label: "una imagen", node: <FileLightboxDemo items={[PORTADA]} /> },
    {
      label: "varias imágenes",
      node: <FileLightboxDemo items={[PORTADA, COMPROBANTE]} />,
    },
    {
      label: "un archivo que no es imagen",
      node: <FileLightboxDemo items={[ESTADO_DE_CUENTA]} />,
    },
  ],
  gestures: [
    {
      label: "deslizar y flechas",
      node: <FileLightboxDemo items={[PORTADA, COMPROBANTE]} />,
    },
    {
      label: "Escape y arrastrar hacia abajo",
      node: <FileLightboxDemo items={[COMPROBANTE]} />,
    },
  ],
  states: [
    {
      label: "cerrado",
      node: <FileLightboxDemo items={[PORTADA, ESTADO_DE_CUENTA]} />,
    },
    {
      label: "abierto",
      node: <FileLightboxDemo items={[PORTADA]} />,
    },
    {
      label: "con zoom",
      node: <FileLightboxDemo items={[COMPROBANTE]} />,
    },
  ],
}
