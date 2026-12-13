import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const avatarCropDoc: GalleryComponentMeta = {
  id: "avatar-crop",
  name: "AvatarCropDialog",
  category: "entradas",
  kind: "ui",
  description:
    "Encuadre circular de la foto antes de subirla: se arrastra, se amplía con el pellizco, la rueda o los botones y solo sale la imagen recortada.",
  whenToUse:
    "La foto de perfil o el logo redondo de una entidad: elegir la foto y decidir qué parte se ve en el círculo.",
  whenNotToUse:
    "Una imagen ancha como una portada, un logo rectangular o un archivo que no es imagen: esas variantes suben el archivo tal cual.",
  importPath: "@/src/shared/components/media/avatar-crop",
  snippet: `import { AvatarCropDialog } from "@/src/shared/components/media/avatar-crop"

<AvatarCropDialog
  file={photo}
  onCancel={() => setPhoto(null)}
  onConfirm={(cropped) => {
    setPhoto(null)
    upload(cropped)
  }}
/>`,
  subcomponents: [],
  anatomy: [
    {
      name: "AvatarCropDialog",
      children: [
        { name: "Marco circular", children: [{ name: "Foto" }] },
        { name: "Control de zoom" },
        { name: "Cancelar" },
        { name: "Usar foto" },
      ],
    },
  ],
  variants: [
    {
      name: "controls",
      values:
        "arrastre, pellizco, rueda del ratón y botones de alejar y ampliar",
    },
    { name: "zoom", values: "100% a 300%" },
    {
      name: "states",
      values: "abierto, con zoom, confirmado y cancelado",
    },
  ],
  props: [
    {
      name: "file",
      type: "File | null",
      description:
        "La foto elegida. Con `null` el recorte está cerrado y no cambia nada.",
    },
    {
      name: "onConfirm",
      type: "(cropped: File) => void",
      description:
        "Entrega la imagen ya recortada, en PNG y como mucho de 512 px: es la que se sube.",
    },
    {
      name: "onCancel",
      type: "() => void",
      description:
        "Se llama al pulsar «Cancelar» o cerrar. La foto anterior se conserva.",
    },
    {
      name: "initialZoom",
      type: "number",
      description:
        "Con qué zoom abre, de 1 a 3. Por defecto 1: la foto encajada en el círculo.",
    },
  ],
}
