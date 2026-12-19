import { useState } from "react"

import { MonthPicker } from "@/src/shared/components/forms/month-picker"

import type { GalleryDemoItem } from "@/src/modules/galleries/ui-gallery/catalog/types"

function MonthPickerDemo() {
  const [date, setDate] = useState(new Date(2026, 9, 14))

  return (
    <MonthPicker
      className="w-full max-w-xs"
      value={date}
      onChange={setDate}
      onConfirm={setDate}
      locale="es-DO"
      variant="month"
      getDayItems={(day) =>
        day.getDate() === 14
          ? [
              { id: "ana", label: "Ana Pérez", color: "#0f766e" },
              { id: "luis", label: "Luis Gómez", color: "#b45309" },
              { id: "maria", label: "María Ruiz", color: "#7c3aed" },
            ]
          : []
      }
      indicator="avatars"
    />
  )
}

export const monthPickerDemos: readonly GalleryDemoItem[] = [
  {
    label: "Calendario mensual con marcas y hoja de fecha",
    code: `
const [date, setDate] = useState(new Date(2026, 9, 14))

<MonthPicker
  className="w-full max-w-xs"
  value={date}
  onChange={setDate}
  onConfirm={setDate}
  locale="es-DO"
  variant="month"
  getDayItems={(day) =>
    day.getDate() === 14
      ? [
          { id: "ana", label: "Ana Pérez", color: "#0f766e" },
          { id: "luis", label: "Luis Gómez", color: "#b45309" },
          { id: "maria", label: "María Ruiz", color: "#7c3aed" },
        ]
      : []
  }
  indicator="avatars"
/>
`,
    node: <MonthPickerDemo />,
  },
]
