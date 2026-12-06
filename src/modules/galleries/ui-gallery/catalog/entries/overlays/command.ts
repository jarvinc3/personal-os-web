import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const commandDoc: GalleryComponentMeta = {
  id: "command",
  name: "Command",
  category: "overlays",
  kind: "ui",
  description: "Paleta de búsqueda con grupos, atajos y estado vacío.",
  whenToUse:
    "Una búsqueda de acciones o de registros con teclado, normalmente dentro de un Dialog.",
  whenNotToUse:
    "Una lista de navegación normal: el sidebar. Una selección de catálogo: Combobox.",
  importPath: "@/src/shared/components/ui/command",
  snippet: `import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/src/shared/components/ui/command"

<Command>
  <CommandInput placeholder="Buscar una acción" />
  <CommandList>
    <CommandEmpty>Sin resultados</CommandEmpty>
    <CommandGroup heading="Ir a">
      <CommandItem>Inicio</CommandItem>
    </CommandGroup>
  </CommandList>
</Command>`,
  subcomponents: [
    "CommandInput",
    "CommandList",
    "CommandEmpty",
    "CommandGroup",
    "CommandItem",
    "CommandShortcut",
    "CommandSeparator",
    "CommandDialog",
  ],
  anatomy: [
    {
      name: "Command",
      children: [
        { name: "CommandInput" },
        {
          name: "CommandList",
          children: [
            { name: "CommandEmpty" },
            { name: "CommandGroup", children: [{ name: "CommandItem" }] },
          ],
        },
      ],
    },
  ],
  variants: [
    {
      name: "CommandDialog",
      values: "paleta modal con título accesible",
    },
  ],
  props: [
    {
      name: "children",
      type: "ReactNode",
      description: "Composición de input, lista, grupos e ítems.",
    },
  ],
}
