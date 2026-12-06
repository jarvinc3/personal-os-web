import { useState } from "react"
import { HomeIcon, LandmarkIcon, SearchIcon, WalletIcon } from "lucide-react"

import { simulatedTap } from "@/src/modules/galleries/ui-gallery/simulated-tap"
import { Button } from "@/src/shared/components/ui/button"
import {
  Command,
  CommandDialog,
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

function CommandDialogExample() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <SearchIcon />
        Abrir paleta
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <Command>
          <CommandInput
            placeholder="Buscar una acción"
            aria-label="Buscar una acción"
          />
          <CommandList>
            <CommandEmpty>Sin resultados</CommandEmpty>
            <CommandGroup heading="Ir a">
              <CommandItem>
                <HomeIcon />
                Inicio
              </CommandItem>
              <CommandItem>
                <LandmarkIcon />
                Finanzas
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  )
}

export const commandDemos: readonly GalleryDemoItem[] = [
  {
    label: "Paleta con grupos y vacío",
    code: `
<div className="w-full rounded-2xl border border-border">
  <Command>
    <CommandInput
      placeholder="Buscar una acción"
      aria-label="Buscar una acción"
    />
    <CommandList>
      <CommandEmpty>Sin resultados</CommandEmpty>
      <CommandGroup heading="Ir a">
        <CommandItem onSelect={() => simulatedTap("Inicio")}>
          <HomeIcon />
          Inicio
          <CommandShortcut>G I</CommandShortcut>
        </CommandItem>
        <CommandItem onSelect={() => simulatedTap("Finanzas")}>
          <LandmarkIcon />
          Finanzas
          <CommandShortcut>G F</CommandShortcut>
        </CommandItem>
      </CommandGroup>
      <CommandSeparator />
      <CommandGroup heading="Acciones">
        <CommandItem onSelect={() => simulatedTap("Nueva cuenta")}>
          <WalletIcon />
          Nueva cuenta
        </CommandItem>
      </CommandGroup>
    </CommandList>
  </Command>
</div>
`,
    node: (
      <div className="w-full rounded-2xl border border-border">
        <Command>
          <CommandInput
            placeholder="Buscar una acción"
            aria-label="Buscar una acción"
          />
          <CommandList>
            <CommandEmpty>Sin resultados</CommandEmpty>
            <CommandGroup heading="Ir a">
              <CommandItem onSelect={() => simulatedTap("Inicio")}>
                <HomeIcon />
                Inicio
                <CommandShortcut>G I</CommandShortcut>
              </CommandItem>
              <CommandItem onSelect={() => simulatedTap("Finanzas")}>
                <LandmarkIcon />
                Finanzas
                <CommandShortcut>G F</CommandShortcut>
              </CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="Acciones">
              <CommandItem onSelect={() => simulatedTap("Nueva cuenta")}>
                <WalletIcon />
                Nueva cuenta
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </div>
    ),
  },
]

export const commandVariantDemos: GalleryVariantGroupDemos = {
  CommandDialog: [
    {
      label: "paleta modal con título accesible",
      node: <CommandDialogExample />,
    },
  ],
}
