import { SearchIcon, StoreIcon, TagIcon } from "lucide-react"

import { simulatedTap } from "@/src/modules/galleries/ui-gallery/simulated-tap"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/src/shared/components/ui/command"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const commandDemos: readonly GalleryDemoItem[] = [
  {
    label: "Paleta con resultados",
    code: `
<Command shouldFilter={false} className="border">
  <CommandInput placeholder="Buscar" />
  <CommandList>
    <CommandGroup heading="Resultados">
      <CommandItem value="1" onSelect={select}>
        <StoreIcon />
        Supermercado del centro
        <CommandShortcut>Enter</CommandShortcut>
      </CommandItem>
      <CommandItem value="2" onSelect={select}>
        <TagIcon />
        Comida
      </CommandItem>
    </CommandGroup>
    <CommandSeparator />
  </CommandList>
</Command>
`,
    node: (
      <Command
        shouldFilter={false}
        className="w-full max-w-sm border"
        aria-label="Buscar resultados"
      >
        <CommandInput placeholder="Buscar" aria-label="Buscar" />
        <CommandList>
          <CommandGroup heading="Resultados">
            <CommandItem value="1" onSelect={() => simulatedTap("Resultado")}>
              <StoreIcon />
              Supermercado del centro
              <CommandShortcut>Enter</CommandShortcut>
            </CommandItem>
            <CommandItem value="2" onSelect={() => simulatedTap("Resultado")}>
              <TagIcon />
              Comida
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
        </CommandList>
      </Command>
    ),
  },
  {
    label: "Vacío",
    code: `
<Command shouldFilter={false} className="border">
  <CommandInput placeholder="Buscar" />
  <CommandList>
    <CommandEmpty>Sin resultados</CommandEmpty>
  </CommandList>
</Command>
`,
    node: (
      <Command
        shouldFilter={false}
        className="w-full max-w-sm border"
        aria-label="Buscar sin resultados"
      >
        <CommandInput placeholder="Buscar" aria-label="Buscar" />
        <CommandList>
          <CommandEmpty>Sin resultados</CommandEmpty>
        </CommandList>
      </Command>
    ),
  },
]

export const commandVariantDemos: GalleryVariantGroupDemos = {
  states: [
    {
      label: "normal",
      node: (
        <Command
          shouldFilter={false}
          className="w-full max-w-sm border"
          aria-label="Buscar resultados"
        >
          <CommandInput placeholder="Buscar" aria-label="Buscar" />
          <CommandList>
            <CommandGroup heading="Resultados">
              <CommandItem value="1" onSelect={() => simulatedTap("Resultado")}>
                <SearchIcon />
                Resultado
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      ),
    },
    {
      label: "empty",
      node: (
        <Command
          shouldFilter={false}
          className="w-full max-w-sm border"
          aria-label="Buscar sin resultados"
        >
          <CommandInput placeholder="Buscar" aria-label="Buscar" />
          <CommandList>
            <CommandEmpty>Sin resultados</CommandEmpty>
          </CommandList>
        </Command>
      ),
    },
  ],
}
