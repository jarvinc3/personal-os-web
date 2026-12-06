import { useState } from "react"
import { CalendarDaysIcon } from "lucide-react"

import { DayListField } from "@/src/shared/components/forms/day-list-field"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

function DayListFieldDemo() {
  const [days, setDays] = useState("1, 15")

  return (
    <DayListField
      label="Días de pago"
      icon={CalendarDaysIcon}
      value={days}
      onChange={setDays}
    />
  )
}

export const dayListFieldDemos: readonly GalleryDemoItem[] = [
  {
    label: "Dos días y el botón para agregar",
    code: `
const [days, setDays] = useState("1, 15")

<DayListField
  label="Días de pago"
  icon={CalendarDaysIcon}
  value={days}
  onChange={setDays}
/>
`,
    node: <DayListFieldDemo />,
  },
]

export const dayListFieldVariantDemos: GalleryVariantGroupDemos = {
  states: [
    {
      label: "un día",
      node: (
        <DayListField
          label="Días de pago"
          icon={CalendarDaysIcon}
          value="15"
          onChange={() => {}}
        />
      ),
    },
    {
      label: "varios días",
      node: (
        <DayListField
          label="Días de pago"
          icon={CalendarDaysIcon}
          value="1, 15"
          onChange={() => {}}
        />
      ),
    },
    {
      label: "sin días libres",
      node: (
        <DayListField
          label="Días de pago"
          icon={CalendarDaysIcon}
          value=""
          onChange={() => {}}
        />
      ),
    },
    {
      label: "invalid",
      node: (
        <DayListField
          label="Días de pago"
          icon={CalendarDaysIcon}
          value="32"
          onChange={() => {}}
          error="Elige un día entre 1 y 31"
        />
      ),
    },
    {
      label: "disabled",
      node: (
        <DayListField
          label="Días de pago"
          icon={CalendarDaysIcon}
          value="1, 15"
          onChange={() => {}}
          disabled
        />
      ),
    },
  ],
  "min / max": [
    {
      label: "rango de días permitido",
      node: (
        <DayListField
          label="Días de pago"
          icon={CalendarDaysIcon}
          value="10"
          onChange={() => {}}
          min={1}
          max={15}
        />
      ),
    },
  ],
}
