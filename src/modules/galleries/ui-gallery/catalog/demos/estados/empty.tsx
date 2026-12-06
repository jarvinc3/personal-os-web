import { PlusIcon, SearchXIcon, WalletIcon } from "lucide-react"

import { simulatedTap } from "@/src/modules/galleries/ui-gallery/simulated-tap"
import { Button } from "@/src/shared/components/ui/button"
import {
  EMPTY_COMPACT_CLASS_NAME,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const emptyDemos: readonly GalleryDemoItem[] = [
  {
    label: "Con acción, sin resultados y compacta",
    code: `
<div className="flex w-full flex-col gap-3">
  <Empty className="border p-6">
    <EmptyHeader>
      <EmptyMedia variant="icon">
        <WalletIcon />
      </EmptyMedia>
      <EmptyTitle>Sin cuentas todavía</EmptyTitle>
      <EmptyDescription>
        Agrega una cuenta para ver su saldo y sus movimientos.
      </EmptyDescription>
    </EmptyHeader>
    <EmptyContent>
      <Button size="sm" onClick={() => simulatedTap("Agregar cuenta")}>
        <PlusIcon />
        Agregar cuenta
      </Button>
    </EmptyContent>
  </Empty>
  <Empty className="border p-6">
    <EmptyHeader>
      <EmptyMedia variant="icon">
        <SearchXIcon />
      </EmptyMedia>
      <EmptyTitle>La búsqueda no encontró nada</EmptyTitle>
      <EmptyDescription>
        Prueba con otro nombre o con un monto menor.
      </EmptyDescription>
    </EmptyHeader>
  </Empty>
  <Empty className={cn(EMPTY_COMPACT_CLASS_NAME, "border")}>
    <EmptyHeader>
      <EmptyTitle>Ningún país coincide</EmptyTitle>
    </EmptyHeader>
  </Empty>
</div>
`,
    node: (
      <div className="flex w-full flex-col gap-3">
        <Empty className="border p-6">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <WalletIcon />
            </EmptyMedia>
            <EmptyTitle>Sin cuentas todavía</EmptyTitle>
            <EmptyDescription>
              Agrega una cuenta para ver su saldo y sus movimientos.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button size="sm" onClick={() => simulatedTap("Agregar cuenta")}>
              <PlusIcon />
              Agregar cuenta
            </Button>
          </EmptyContent>
        </Empty>
        <Empty className="border p-6">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchXIcon />
            </EmptyMedia>
            <EmptyTitle>La búsqueda no encontró nada</EmptyTitle>
            <EmptyDescription>
              Prueba con otro nombre o con un monto menor.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
        <Empty className={`${EMPTY_COMPACT_CLASS_NAME} border`}>
          <EmptyHeader>
            <EmptyTitle>Ningún país coincide</EmptyTitle>
          </EmptyHeader>
        </Empty>
      </div>
    ),
  },
]

export const emptyVariantDemos: GalleryVariantGroupDemos = {
  "variant (EmptyMedia)": [
    {
      label: "default",
      node: (
        <Empty className="w-full max-w-sm border p-6">
          <EmptyHeader>
            <EmptyMedia>
              <WalletIcon />
            </EmptyMedia>
            <EmptyTitle>Sin cuentas todavía</EmptyTitle>
          </EmptyHeader>
        </Empty>
      ),
    },
    {
      label: "icon",
      node: (
        <Empty className="w-full max-w-sm border p-6">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <WalletIcon />
            </EmptyMedia>
            <EmptyTitle>Sin cuentas todavía</EmptyTitle>
          </EmptyHeader>
        </Empty>
      ),
    },
  ],
  size: [
    {
      label: "normal",
      node: (
        <Empty className="w-full max-w-sm border p-6">
          <EmptyHeader>
            <EmptyTitle>Sin resultados</EmptyTitle>
            <EmptyDescription>
              Prueba con otro nombre o con un monto menor.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ),
    },
    {
      label: "compacta con EMPTY_COMPACT_CLASS_NAME",
      node: (
        <Empty className={`${EMPTY_COMPACT_CLASS_NAME} w-full max-w-sm border`}>
          <EmptyHeader>
            <EmptyTitle>Ningún país coincide</EmptyTitle>
          </EmptyHeader>
        </Empty>
      ),
    },
  ],
}
