import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const popoverDoc: GalleryComponentMeta = {
  id: "popover",
  name: "Popover",
  category: "overlays",
  kind: "ui",
  description: "Panel flotante anclado a un control.",
  whenToUse:
    "Un ajuste puntual, una ayuda o un contenido corto junto a su disparador.",
  whenNotToUse:
    "Un formulario de edición: una hoja con Drawer. Un menú de acciones: DropdownMenu.",
  importPath: "@/src/shared/components/ui/popover",
  snippet: `import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/src/shared/components/ui/popover"

<Popover>
  <PopoverTrigger render={<Button variant="outline" />}>Ajustes</PopoverTrigger>
  <PopoverContent>
    <PopoverHeader>
      <PopoverTitle>Densidad</PopoverTitle>
      <PopoverDescription>Se aplica solo a esta vista.</PopoverDescription>
    </PopoverHeader>
  </PopoverContent>
</Popover>`,
  subcomponents: [
    "PopoverTrigger",
    "PopoverContent",
    "PopoverHeader",
    "PopoverTitle",
    "PopoverDescription",
    "PopoverPopup",
    "PopoverPortal",
    "PopoverPositioner",
  ],
  anatomy: [
    {
      name: "Popover",
      children: [
        { name: "PopoverTrigger" },
        { name: "PopoverContent", children: [{ name: "PopoverHeader" }] },
      ],
    },
  ],
  variants: [
    {
      name: "side / align",
      values: "top, bottom, left, right; start, center, end",
    },
  ],
  props: [
    {
      name: "open / onOpenChange",
      type: "boolean / (open: boolean) => void",
      description: "Estado del panel.",
    },
  ],
}
