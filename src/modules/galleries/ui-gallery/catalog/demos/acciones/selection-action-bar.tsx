import type { ReactNode } from "react"
import { Share2Icon, Trash2Icon } from "lucide-react"

import { simulatedTap } from "@/src/modules/galleries/ui-gallery/simulated-tap"
import {
  SelectionActionBar,
  type SelectionAction,
} from "@/src/shared/components/shell/selection-action-bar"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

const SHARE_ACTION: SelectionAction = {
  id: "share",
  label: "Compartir",
  icon: Share2Icon,
  onSelect: () => simulatedTap("Compartir la selección"),
}

const DELETE_ACTION: SelectionAction = {
  id: "delete",
  label: "Eliminar",
  icon: Trash2Icon,
  onSelect: () => simulatedTap("Eliminar la selección"),
}

/**
 * El marco de la vista previa: al ser un bloque contenedor (`transform`), la
 * barra fija se queda dentro en vez de tapar la galería entera.
 */
function SelectionBarFrame({ children }: { children: ReactNode }) {
  return (
    <div className="relative h-40 [transform:translateZ(0)] overflow-hidden rounded-2xl bg-background ring-1 ring-border">
      <div className="h-32 overflow-y-auto p-3 text-xs text-muted-foreground">
        La lista sigue visible detrás de la barra.
      </div>
      {children}
    </div>
  )
}

export const selectionActionBarDemos: readonly GalleryDemoItem[] = [
  {
    label: "Un elemento seleccionado",
    code: `
<SelectionActionBar
  selection={{ count: 1 }}
  actions={[{ id: "share", label: "Compartir", icon: Share2Icon, onSelect: share }]}
  onClear={exitSelection}
/>
`,
    node: (
      <SelectionBarFrame>
        <SelectionActionBar
          selection={{ count: 1 }}
          actions={[SHARE_ACTION]}
          onClear={() => simulatedTap("Salir de la selección")}
        />
      </SelectionBarFrame>
    ),
  },
  {
    label: "Varios seleccionados, con el pendiente y dos acciones",
    code: `
<SelectionActionBar
  selection={{ count: 3, detail: { label: "Pendiente", value: "RD$ 4,250.00" } }}
  actions={[
    { id: "share", label: "Compartir", icon: Share2Icon, onSelect: share },
    { id: "delete", label: "Eliminar", icon: Trash2Icon, onSelect: remove },
  ]}
  onClear={exitSelection}
/>
`,
    node: (
      <SelectionBarFrame>
        <SelectionActionBar
          selection={{
            count: 3,
            detail: { label: "Pendiente", value: "RD$ 4,250.00" },
          }}
          actions={[SHARE_ACTION, DELETE_ACTION]}
          onClear={() => simulatedTap("Salir de la selección")}
        />
      </SelectionBarFrame>
    ),
  },
]

export const selectionActionBarVariantDemos: GalleryVariantGroupDemos = {
  selection: [
    {
      label: "uno",
      node: (
        <SelectionBarFrame>
          <SelectionActionBar
            selection={{ count: 1 }}
            actions={[SHARE_ACTION]}
            onClear={() => {}}
          />
        </SelectionBarFrame>
      ),
    },
    {
      label: "varios",
      node: (
        <SelectionBarFrame>
          <SelectionActionBar
            selection={{ count: 5 }}
            actions={[SHARE_ACTION]}
            onClear={() => {}}
          />
        </SelectionBarFrame>
      ),
    },
  ],
  detail: [
    {
      label: "sin detalle",
      node: (
        <SelectionBarFrame>
          <SelectionActionBar
            selection={{ count: 2 }}
            actions={[SHARE_ACTION]}
            onClear={() => {}}
          />
        </SelectionBarFrame>
      ),
    },
    {
      label: "con el pendiente",
      node: (
        <SelectionBarFrame>
          <SelectionActionBar
            selection={{
              count: 2,
              detail: { label: "Pendiente", value: "RD$ 4,250.00" },
            }}
            actions={[SHARE_ACTION]}
            onClear={() => {}}
          />
        </SelectionBarFrame>
      ),
    },
  ],
  states: [
    {
      label: "oculta",
      node: (
        <SelectionBarFrame>
          <SelectionActionBar
            selection={{ count: 0 }}
            actions={[SHARE_ACTION]}
            onClear={() => {}}
          />
        </SelectionBarFrame>
      ),
    },
    {
      label: "visible",
      node: (
        <SelectionBarFrame>
          <SelectionActionBar
            selection={{ count: 1 }}
            actions={[SHARE_ACTION]}
            onClear={() => {}}
          />
        </SelectionBarFrame>
      ),
    },
    {
      label: "con la acción deshabilitada",
      node: (
        <SelectionBarFrame>
          <SelectionActionBar
            selection={{ count: 1 }}
            actions={[{ ...SHARE_ACTION, disabled: true }]}
            onClear={() => {}}
          />
        </SelectionBarFrame>
      ),
    },
  ],
}
