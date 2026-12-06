import { useState } from "react"
import {
  ArrowDownLeftIcon,
  ArrowLeftRightIcon,
  ArrowUpRightIcon,
} from "lucide-react"

import { GALLERY_ACCENT } from "@/src/modules/galleries/ui-gallery/fixtures/values"
import { ChoiceGrid } from "@/src/shared/components/forms/choice-grid"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

type MovementKind = "expense" | "income" | "transfer"

const AVATAR_SWATCHES = Array.from({ length: 8 }, (_, index) => ({
  value: `avatar-${index}`,
  label: `Avatar ${index + 1}`,
  color: ["#0f766e", "#b45309", "#7c3aed", "#be123c"][index % 4],
}))

const MOVEMENT_KINDS = [
  { value: "expense", label: "Gasto", icon: ArrowDownLeftIcon },
  { value: "income", label: "Ingreso", icon: ArrowUpRightIcon },
  { value: "transfer", label: "Transferencia", icon: ArrowLeftRightIcon },
] as const

function ChoiceGridDemo() {
  const [kind, setKind] = useState<MovementKind>("expense")
  const [avatar, setAvatar] = useState(AVATAR_SWATCHES[0].value)

  return (
    <div className="flex w-full flex-col gap-4">
      <ChoiceGrid
        value={kind}
        onValueChange={setKind}
        options={MOVEMENT_KINDS}
        ariaLabel="Tipo de movimiento"
        accentColor={GALLERY_ACCENT}
      />
      <ChoiceGrid
        value={avatar}
        onValueChange={setAvatar}
        ariaLabel="Avatar"
        accentColor={GALLERY_ACCENT}
        columns={4}
        options={AVATAR_SWATCHES.map((swatch) => ({
          value: swatch.value,
          label: swatch.label,
          media: (
            <span
              className="flex size-full items-center justify-center text-xs font-semibold text-white"
              style={{ backgroundColor: swatch.color }}
            >
              {swatch.label.slice(0, 2)}
            </span>
          ),
        }))}
      />
    </div>
  )
}

export const choiceGridDemos: readonly GalleryDemoItem[] = [
  {
    label: "Tres opciones con icono y celdas con media",
    code: `
const [kind, setKind] = useState("expense")
const [avatar, setAvatar] = useState("avatar-1")

const MOVEMENT_KINDS = [
  { value: "expense", label: "Gasto", icon: ArrowDownLeftIcon },
  { value: "income", label: "Ingreso", icon: ArrowUpRightIcon },
  { value: "transfer", label: "Transferencia", icon: ArrowLeftRightIcon },
]

<div className="flex w-full flex-col gap-4">
  <ChoiceGrid
    value={kind}
    onValueChange={setKind}
    options={MOVEMENT_KINDS}
    ariaLabel="Tipo de movimiento"
    accentColor="#0f766e"
  />
  <ChoiceGrid
    value={avatar}
    onValueChange={setAvatar}
    ariaLabel="Avatar"
    accentColor="#0f766e"
    columns={4}
    options={AVATAR_SWATCHES.map((swatch) => ({
      value: swatch.value,
      label: swatch.label,
      media: (
        <span
          className="flex size-full items-center justify-center text-xs font-semibold text-white"
          style={{ backgroundColor: swatch.color }}
        >
          {swatch.label.slice(0, 2)}
        </span>
      ),
    }))}
  />
</div>
`,
    node: <ChoiceGridDemo />,
  },
]

export const choiceGridVariantDemos: GalleryVariantGroupDemos = {
  columns: [
    {
      label: "2",
      node: (
        <ChoiceGrid
          value="expense"
          onValueChange={() => {}}
          options={MOVEMENT_KINDS}
          ariaLabel="Tipo de movimiento en dos columnas"
          accentColor={GALLERY_ACCENT}
          columns={2}
        />
      ),
    },
    {
      label: "3",
      node: (
        <ChoiceGrid
          value="expense"
          onValueChange={() => {}}
          options={MOVEMENT_KINDS}
          ariaLabel="Tipo de movimiento en tres columnas"
          accentColor={GALLERY_ACCENT}
          columns={3}
        />
      ),
    },
    {
      label: "4",
      node: (
        <ChoiceGrid
          value="expense"
          onValueChange={() => {}}
          options={MOVEMENT_KINDS}
          ariaLabel="Tipo de movimiento en cuatro columnas"
          accentColor={GALLERY_ACCENT}
          columns={4}
        />
      ),
    },
  ],
  media: [
    {
      label: "icono por opción",
      node: (
        <ChoiceGrid
          value="expense"
          onValueChange={() => {}}
          options={MOVEMENT_KINDS}
          ariaLabel="Tipo de movimiento"
          accentColor={GALLERY_ACCENT}
        />
      ),
    },
    {
      label: "una media propia",
      node: (
        <ChoiceGrid
          value="avatar-0"
          onValueChange={() => {}}
          ariaLabel="Avatar"
          accentColor={GALLERY_ACCENT}
          columns={4}
          options={AVATAR_SWATCHES.map((swatch) => ({
            value: swatch.value,
            label: swatch.label,
            media: (
              <span
                className="flex size-full items-center justify-center text-xs font-semibold text-white"
                style={{ backgroundColor: swatch.color }}
              >
                {swatch.label.slice(0, 2)}
              </span>
            ),
          }))}
        />
      ),
    },
  ],
  states: [
    {
      label: "normal",
      node: (
        <ChoiceGrid<string>
          value=""
          onValueChange={() => {}}
          options={MOVEMENT_KINDS}
          ariaLabel="Tipo de movimiento sin elegir"
          accentColor={GALLERY_ACCENT}
        />
      ),
    },
    {
      label: "selected",
      node: (
        <ChoiceGrid
          value="transfer"
          onValueChange={() => {}}
          options={MOVEMENT_KINDS}
          ariaLabel="Tipo de movimiento elegido"
          accentColor={GALLERY_ACCENT}
        />
      ),
    },
    {
      label: "disabled",
      node: (
        <ChoiceGrid
          value="expense"
          onValueChange={() => {}}
          options={MOVEMENT_KINDS}
          ariaLabel="Tipo de movimiento deshabilitado"
          accentColor={GALLERY_ACCENT}
          disabled
        />
      ),
    },
  ],
}
