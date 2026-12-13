import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const fileLightboxDoc: GalleryComponentMeta = {
  id: "file-lightbox",
  name: "FileLightbox",
  category: "overlays",
  kind: "ui",
  description:
    "Visor a pantalla completa de los archivos subidos: pasa de uno a otro deslizando, amplía la imagen con el pellizco o el doble toque y cierra con la X, Escape o arrastrando hacia abajo.",
  whenToUse:
    "Revisar con detalle una foto o un documento ya elegido en un FileUploader, sin salir de la pantalla donde se está.",
  whenNotToUse:
    "Una sola imagen que se lee entera en su tarjeta, o quitar y cambiar archivos: eso ya lo hace el propio FileUploader.",
  importPath: "@/src/shared/components/media/file-lightbox",
  snippet: `import { FileLightbox } from "@/src/shared/components/media/file-lightbox"

<FileLightbox
  items={items}
  openId={openId}
  onClose={() => setOpenId(null)}
/>`,
  subcomponents: [],
  anatomy: [
    {
      name: "FileLightbox",
      children: [
        {
          name: "Diapositiva",
          children: [{ name: "Imagen" }, { name: "Ficha del archivo" }],
        },
        { name: "Barra de herramientas", children: [{ name: "Cerrar" }] },
        { name: "Flechas de anterior y siguiente" },
      ],
    },
  ],
  variants: [
    {
      name: "slides",
      values: "una imagen, varias imágenes, un archivo que no es imagen",
    },
    {
      name: "gestures",
      values:
        "deslizar, pellizco, doble toque, rueda del ratón, arrastrar hacia abajo, Escape",
    },
    { name: "states", values: "cerrado, abierto y con zoom" },
  ],
  props: [
    {
      name: "items",
      type: "readonly FileLightboxItem[]",
      description:
        "Los archivos en orden: `id`, `name`, la URL de la imagen (`null` si no lo es) y la etiqueta de su familia.",
    },
    {
      name: "openId",
      type: "string | null",
      description:
        "El archivo abierto. Con `null` la vista está cerrada; al tocarla se abre en ese archivo.",
    },
    {
      name: "onClose",
      type: "() => void",
      description:
        "Se llama al cerrar con la X, con Escape o arrastrando hacia abajo.",
    },
  ],
}
