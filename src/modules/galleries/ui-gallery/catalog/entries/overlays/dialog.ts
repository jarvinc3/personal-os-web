import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const dialogDoc: GalleryComponentMeta = {
  id: "dialog",
  name: "Dialog",
  category: "overlays",
  kind: "ui",
  description: "Diálogo modal centrado para contenido o un formulario corto.",
  whenToUse:
    "Un contenido modal que no es una confirmación y no merece una hoja.",
  whenNotToUse:
    "Una edición de producto: una hoja con Drawer por ruta. Una confirmación: AlertDialog.",
  importPath: "@/src/shared/components/ui/dialog",
  snippet: `import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/src/shared/components/ui/dialog"

<Dialog>
  <DialogTrigger render={<Button variant="outline" />}>Abrir</DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Renombrar etiqueta</DialogTitle>
      <DialogDescription>El nombre cambia en todas partes.</DialogDescription>
    </DialogHeader>
  </DialogContent>
</Dialog>`,
  subcomponents: [
    "DialogTrigger",
    "DialogContent",
    "DialogHeader",
    "DialogTitle",
    "DialogDescription",
    "DialogFooter",
    "DialogClose",
  ],
  anatomy: [
    {
      name: "Dialog",
      children: [
        { name: "DialogTrigger" },
        {
          name: "DialogContent",
          children: [{ name: "DialogHeader" }, { name: "DialogFooter" }],
        },
      ],
    },
  ],
  variants: [{ name: "showCloseButton", values: "true, false" }],
  props: [
    {
      name: "open / onOpenChange",
      type: "boolean / (open: boolean) => void",
      description: "Estado del diálogo.",
    },
    {
      name: "showCloseButton (Content)",
      type: "boolean",
      description: "Muestra la X de cierre.",
    },
  ],
}
