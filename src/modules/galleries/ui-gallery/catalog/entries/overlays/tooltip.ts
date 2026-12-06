import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const tooltipDoc: GalleryComponentMeta = {
  id: "tooltip",
  name: "Tooltip",
  category: "overlays",
  kind: "ui",
  description: "Etiqueta flotante al pasar el puntero o enfocar un control.",
  whenToUse: "El nombre de un botón de solo icono o una ayuda breve.",
  whenNotToUse: "Contenido que se toca o un formulario: Popover.",
  importPath: "@/src/shared/components/ui/tooltip",
  snippet: `import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/src/shared/components/ui/tooltip"

<TooltipProvider>
  <Tooltip>
    <TooltipTrigger render={<Button size="icon" />}>
      <PencilIcon />
    </TooltipTrigger>
    <TooltipContent>Editar</TooltipContent>
  </Tooltip>
</TooltipProvider>`,
  subcomponents: ["TooltipTrigger", "TooltipContent", "TooltipProvider"],
  anatomy: [
    {
      name: "TooltipProvider",
      children: [
        {
          name: "Tooltip",
          children: [{ name: "TooltipTrigger" }, { name: "TooltipContent" }],
        },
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
      name: "delay (Provider)",
      type: "number",
      description: "Retardo antes de mostrar el tooltip.",
    },
  ],
}
