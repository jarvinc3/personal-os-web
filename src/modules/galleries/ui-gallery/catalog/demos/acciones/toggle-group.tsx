import { useState } from "react"
import { ArrowDownLeftIcon, ArrowUpRightIcon } from "lucide-react"

import { Field, FieldLabel } from "@/src/shared/components/ui/field"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/src/shared/components/ui/toggle-group"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

const PILL_OPTIONS = [
  { value: "expense", label: "Gasto", icon: ArrowDownLeftIcon },
  { value: "income", label: "Ingreso", icon: ArrowUpRightIcon },
] as const

function SegmentedPillsDemo() {
  const [flow, setFlow] = useState<"expense" | "income">("expense")

  return (
    <div className="flex w-full flex-col gap-3">
      <Field className="gap-1">
        <FieldLabel>Tipo</FieldLabel>
        <ToggleGroup
          value={[flow]}
          onValueChange={(next) => {
            if (next.length > 0) {
              setFlow(next[0])
            }
          }}
          variant="outline"
          size="sm"
          aria-label="Tipo"
        >
          {PILL_OPTIONS.map((option) => {
            const OptionIcon = option.icon
            return (
              <ToggleGroupItem
                key={option.value}
                value={option.value}
                className="rounded-full"
              >
                <OptionIcon />
                {option.label}
              </ToggleGroupItem>
            )
          })}
        </ToggleGroup>
      </Field>
      <ToggleGroup
        defaultValue={["income"]}
        variant="outline"
        size="lg"
        aria-label="Tipo, píldoras anchas"
        className="w-full"
      >
        {PILL_OPTIONS.map((option) => (
          <ToggleGroupItem
            key={option.value}
            value={option.value}
            className="h-11 flex-1 rounded-full text-base"
          >
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )
}

export const toggleGroupDemos: readonly GalleryDemoItem[] = [
  {
    label: "Exclusivo y múltiple",
    code: `
<div className="flex flex-col gap-3">
  <ToggleGroup defaultValue={["expense"]} aria-label="Tipo">
    <ToggleGroupItem value="expense" aria-label="Gasto">
      <ArrowDownLeftIcon />
      Gasto
    </ToggleGroupItem>
    <ToggleGroupItem value="income" aria-label="Ingreso">
      <ArrowUpRightIcon />
      Ingreso
    </ToggleGroupItem>
  </ToggleGroup>
  <ToggleGroup
    multiple
    defaultValue={["saving"]}
    aria-label="Etiquetas"
  >
    <ToggleGroupItem value="saving">Ahorro</ToggleGroupItem>
    <ToggleGroupItem value="fixed">Fijo</ToggleGroupItem>
    <ToggleGroupItem value="variable">Variable</ToggleGroupItem>
  </ToggleGroup>
</div>
`,
    node: (
      <div className="flex flex-col gap-3">
        <ToggleGroup defaultValue={["expense"]} aria-label="Tipo">
          <ToggleGroupItem value="expense" aria-label="Gasto">
            <ArrowDownLeftIcon />
            Gasto
          </ToggleGroupItem>
          <ToggleGroupItem value="income" aria-label="Ingreso">
            <ArrowUpRightIcon />
            Ingreso
          </ToggleGroupItem>
        </ToggleGroup>
        <ToggleGroup multiple defaultValue={["saving"]} aria-label="Etiquetas">
          <ToggleGroupItem value="saving">Ahorro</ToggleGroupItem>
          <ToggleGroupItem value="fixed">Fijo</ToggleGroupItem>
          <ToggleGroupItem value="variable">Variable</ToggleGroupItem>
        </ToggleGroup>
      </div>
    ),
  },
  {
    label: "Píldoras de una sola elección",
    code: `
const [flow, setFlow] = useState("expense")

<Field className="gap-1">
  <FieldLabel>Tipo</FieldLabel>
  <ToggleGroup
    value={[flow]}
    onValueChange={(next) => {
      if (next.length > 0) {
        setFlow(next[0])
      }
    }}
    variant="outline"
    size="sm"
    aria-label="Tipo"
  >
    {PILL_OPTIONS.map((option) => {
      const OptionIcon = option.icon
      return (
        <ToggleGroupItem
          key={option.value}
          value={option.value}
          className="rounded-full"
        >
          <OptionIcon />
          {option.label}
        </ToggleGroupItem>
      )
    })}
  </ToggleGroup>
</Field>
`,
    node: <SegmentedPillsDemo />,
  },
]

export const toggleGroupVariantDemos: GalleryVariantGroupDemos = {
  multiple: [
    {
      label: "false (exclusivo)",
      node: (
        <ToggleGroup defaultValue={["expense"]} aria-label="Tipo de movimiento">
          <ToggleGroupItem value="expense" aria-label="Gasto">
            <ArrowDownLeftIcon />
            Gasto
          </ToggleGroupItem>
          <ToggleGroupItem value="income" aria-label="Ingreso">
            <ArrowUpRightIcon />
            Ingreso
          </ToggleGroupItem>
        </ToggleGroup>
      ),
    },
    {
      label: "true",
      node: (
        <ToggleGroup
          multiple
          defaultValue={["saving", "fixed"]}
          aria-label="Etiquetas"
        >
          <ToggleGroupItem value="saving">Ahorro</ToggleGroupItem>
          <ToggleGroupItem value="fixed">Fijo</ToggleGroupItem>
          <ToggleGroupItem value="variable">Variable</ToggleGroupItem>
        </ToggleGroup>
      ),
    },
  ],
  variant: [
    {
      label: "default",
      node: (
        <ToggleGroup defaultValue={["one"]} aria-label="Rango">
          <ToggleGroupItem value="one">Uno</ToggleGroupItem>
          <ToggleGroupItem value="two">Dos</ToggleGroupItem>
        </ToggleGroup>
      ),
    },
    {
      label: "outline",
      node: (
        <ToggleGroup
          variant="outline"
          defaultValue={["one"]}
          aria-label="Rango"
        >
          <ToggleGroupItem value="one">Uno</ToggleGroupItem>
          <ToggleGroupItem value="two">Dos</ToggleGroupItem>
        </ToggleGroup>
      ),
    },
  ],
  size: [
    {
      label: "sm",
      node: (
        <ToggleGroup size="sm" aria-label="Rango pequeño">
          <ToggleGroupItem value="one">Uno</ToggleGroupItem>
          <ToggleGroupItem value="two">Dos</ToggleGroupItem>
        </ToggleGroup>
      ),
    },
    {
      label: "default",
      node: (
        <ToggleGroup aria-label="Rango">
          <ToggleGroupItem value="one">Uno</ToggleGroupItem>
          <ToggleGroupItem value="two">Dos</ToggleGroupItem>
        </ToggleGroup>
      ),
    },
    {
      label: "lg",
      node: (
        <ToggleGroup size="lg" aria-label="Rango grande">
          <ToggleGroupItem value="one">Uno</ToggleGroupItem>
          <ToggleGroupItem value="two">Dos</ToggleGroupItem>
        </ToggleGroup>
      ),
    },
  ],
  states: [
    {
      label: "pressed",
      node: (
        <ToggleGroup defaultValue={["one"]} aria-label="Rango pulsado">
          <ToggleGroupItem value="one">Uno</ToggleGroupItem>
          <ToggleGroupItem value="two">Dos</ToggleGroupItem>
        </ToggleGroup>
      ),
    },
    {
      label: "unpressed",
      node: (
        <ToggleGroup aria-label="Rango sin pulsar">
          <ToggleGroupItem value="one">Uno</ToggleGroupItem>
          <ToggleGroupItem value="two">Dos</ToggleGroupItem>
        </ToggleGroup>
      ),
    },
    {
      label: "disabled",
      node: (
        <ToggleGroup disabled defaultValue={["one"]} aria-label="Deshabilitado">
          <ToggleGroupItem value="one">Uno</ToggleGroupItem>
          <ToggleGroupItem value="two">Dos</ToggleGroupItem>
        </ToggleGroup>
      ),
    },
  ],
}
