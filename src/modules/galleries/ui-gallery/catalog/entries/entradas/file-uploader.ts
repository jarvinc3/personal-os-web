import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const fileUploaderDoc: GalleryComponentMeta = {
  id: "file-uploader",
  name: "FileUploader",
  category: "entradas",
  kind: "ui",
  description:
    "Zona de subida con vista previa, progreso por archivo y acción de quitar; también pinta un archivo que ya está guardado.",
  whenToUse:
    "Subir el logo de una institución o un comercio, adjuntar un PDF de estado de cuenta o elegir una imagen de portada.",
  whenNotToUse:
    "Mostrar un archivo que solo se lee: Attachment. Elegir entre avatares ya guardados: ChoiceGrid.",
  importPath: "@/src/shared/components/forms/file-uploader",
  snippet: `import { FileUploader, selectedFile } from "@/src/shared/components/forms/file-uploader"

<FileUploader
  variant="files"
  accept={["application/pdf"]}
  maxSizeMB={10}
  label="Estado de cuenta"
  storedFiles={stored}
  onRemoveStored={removeStored}
  upload={async (file, onProgress) => {
    onProgress(100)
    await sendFile(file)
  }}
  onChange={(entries) => setFile(selectedFile(entries))}
/>`,
  subcomponents: [],
  anatomy: [
    {
      name: "FileUploader",
      children: [
        { name: "Zona de subida" },
        { name: "Vista previa" },
        { name: "Progreso" },
        { name: "Quitar" },
      ],
    },
  ],
  variants: [
    { name: "variant", values: "avatar, single-image, multi-image, files" },
    {
      name: "states",
      values: "vacío, con archivo, límite alcanzado, deshabilitado",
    },
  ],
  props: [
    {
      name: "variant",
      type: '"avatar" | "single-image" | "multi-image" | "files"',
      description:
        "Qué se ve: la marca redonda, una imagen ancha, una cuadrícula o la lista con imágenes, audio y documentos.",
    },
    {
      name: "accept / maxFiles / maxSizeMB",
      type: "string[] / number / number",
      description:
        "Qué tipos entran, cuántos y hasta qué tamaño. Cada variante trae su valor por defecto.",
    },
    {
      name: "upload",
      type: "(file: File, onProgress: (percent: number) => void) => Promise<void>",
      description:
        "Sube el archivo. Sin él, la zona solo elige y la subida la hace quien la usa.",
    },
    {
      name: "storedFiles / onRemoveStored",
      type: "FileUploaderStoredFile[] / (file) => void",
      description:
        "Archivos que ya están en el servidor. Sin el segundo, no ofrecen quitarlos.",
    },
    {
      name: "onChange",
      type: "(entries: FileUploaderEntry[]) => void",
      description:
        "Los archivos de la sesión en cada alta, cambio o quita. `selectedFile` devuelve el elegido.",
    },
    {
      name: "label / hint / disabled / capture",
      type: 'string / string / boolean / "user" | "environment"',
      description:
        "Texto de arriba, pista de abajo, bloqueo del control y cámara directa en móvil.",
    },
  ],
}
