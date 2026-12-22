import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const commandDoc: GalleryComponentMeta = {
  id: "command",
  name: "Command",
  category: "overlays",
  kind: "ui",
  description:
    "Paleta modal para buscar y elegir entre resultados con teclado.",
  whenToUse:
    "Una búsqueda global o de una lista de resultados donde el teclado manda y la elección navega o ejecuta una acción.",
  whenNotToUse:
    "Un catálogo largo con filtros propios: se elige en su drawer de entidad. Una confirmación: AlertDialog.",
  importPath: "@/src/shared/components/ui/command",
  snippet: `import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/src/shared/components/ui/command"

<CommandDialog open={open} onOpenChange={setOpen} title="Buscar">
  <Command shouldFilter={false}>
    <CommandInput placeholder="Buscar" onValueChange={setQuery} />
    <CommandList>
      <CommandEmpty>Sin resultados</CommandEmpty>
      <CommandGroup heading="Resultados">
        <CommandItem value="1" onSelect={() => select("1")}>
          Resultado
        </CommandItem>
      </CommandGroup>
    </CommandList>
  </Command>
</CommandDialog>`,
  subcomponents: [
    "CommandDialog",
    "CommandInput",
    "CommandList",
    "CommandEmpty",
    "CommandGroup",
    "CommandItem",
    "CommandSeparator",
    "CommandShortcut",
  ],
  anatomy: [
    {
      name: "CommandDialog",
      children: [
        {
          name: "Command",
          children: [
            { name: "CommandInput" },
            {
              name: "CommandList",
              children: [
                { name: "CommandEmpty" },
                {
                  name: "CommandGroup",
                  children: [
                    { name: "CommandItem" },
                    { name: "CommandSeparator" },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  variants: [{ name: "states", values: "normal, empty, loading, error" }],
  props: [
    {
      name: "open / onOpenChange",
      type: "boolean / (open: boolean) => void",
      description: "Estado del diálogo de la paleta.",
    },
    {
      name: "title / description",
      type: "string",
      description: "Texto accesible del diálogo.",
    },
    {
      name: "shouldFilter (Command)",
      type: "boolean",
      description:
        "false cuando los resultados vienen de una búsqueda externa ya filtrada.",
    },
    {
      name: "onValueChange (CommandInput)",
      type: "(value: string) => void",
      description: "Cambio del texto de búsqueda.",
    },
    {
      name: "onSelect (CommandItem)",
      type: "(value: string) => void",
      description: "Acción al elegir el resultado con clic o Enter.",
    },
    {
      name: "trailing (CommandInput)",
      type: "ReactNode",
      description: "Control extra dentro del campo, como la X para limpiar.",
    },
  ],
}
