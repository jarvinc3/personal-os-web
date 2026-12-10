import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const attachmentDoc: GalleryComponentMeta = {
  id: "attachment",
  name: "Attachment",
  category: "entradas",
  kind: "ui",
  description:
    "Archivo adjunto con media, título, tamaño y acciones de quitar o abrir.",
  whenToUse: "La evidencia de un correo que ya está guardada y solo se lee.",
  whenNotToUse:
    "Elegir o subir un archivo: eso es FileUploader. Una card de una entidad financiera: cada entidad tiene la suya.",
  importPath: "@/src/shared/components/ui/attachment",
  snippet: `import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@/src/shared/components/ui/attachment"

<Attachment>
  <AttachmentMedia><FileTextIcon /></AttachmentMedia>
  <AttachmentContent>
    <AttachmentTitle>estado-de-cuenta.pdf</AttachmentTitle>
    <AttachmentDescription>PDF · 2.4 MB</AttachmentDescription>
  </AttachmentContent>
</Attachment>`,
  subcomponents: [
    "AttachmentGroup",
    "AttachmentMedia",
    "AttachmentContent",
    "AttachmentTitle",
    "AttachmentDescription",
    "AttachmentActions",
    "AttachmentAction",
    "AttachmentTrigger",
  ],
  anatomy: [
    {
      name: "Attachment",
      children: [
        { name: "AttachmentMedia" },
        { name: "AttachmentContent" },
        { name: "AttachmentActions" },
      ],
    },
  ],
  variants: [
    { name: "state", values: "idle, uploading, processing, error, done" },
    { name: "size", values: "default, sm, xs" },
    { name: "orientation", values: "horizontal, vertical" },
    { name: "variant (Media)", values: "icon, image" },
  ],
  props: [
    {
      name: "state",
      type: '"idle" | "uploading" | "processing" | "error" | "done"',
      description: "Estado visual del archivo.",
    },
    {
      name: "size",
      type: '"default" | "sm" | "xs"',
      description: "Escala del adjunto.",
    },
    {
      name: "orientation",
      type: '"horizontal" | "vertical"',
      description: "Fila compacta o tarjeta de archivo.",
    },
    {
      name: "variant (AttachmentMedia)",
      type: '"icon" | "image"',
      description: "Icono del tipo de archivo o una miniatura de imagen.",
    },
  ],
}
