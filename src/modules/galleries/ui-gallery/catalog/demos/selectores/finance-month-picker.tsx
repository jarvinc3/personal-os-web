import { useState } from "react"

import { listYearMonths } from "@/src/modules/finance/shared/lib/ledger/timeline/month-window"
import { FinanceMonthPicker } from "@/src/modules/finance/transactions/components/transactions-list/month-picker"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

/** Meses y mes en curso fijos: la galería no depende del día en que se abre. */
const MONTH_PICKER_MONTHS = listYearMonths(
  new Date(2026, 3, 1),
  new Date(2027, 3, 1)
)

const MONTH_PICKER_CURRENT = "2026-10"

function FinanceMonthPickerDemo() {
  const [month, setMonth] = useState(MONTH_PICKER_CURRENT)

  return (
    <FinanceMonthPicker
      months={MONTH_PICKER_MONTHS}
      activeMonthKey={month}
      currentMonthKey={MONTH_PICKER_CURRENT}
      locale="es-DO"
      onSelect={setMonth}
    />
  )
}

export const financeMonthPickerDemos: readonly GalleryDemoItem[] = [
  {
    label: "Mes actual elegido entre trece meses",
    code: `
const [month, setMonth] = useState("2026-10")

const months = listYearMonths(new Date(2026, 3, 1), new Date(2027, 3, 1))

<FinanceMonthPicker
  months={months}
  activeMonthKey={month}
  currentMonthKey="2026-10"
  locale="es-DO"
  onSelect={setMonth}
/>
`,
    node: <FinanceMonthPickerDemo />,
  },
]

export const financeMonthPickerVariantDemos: GalleryVariantGroupDemos = {
  states: [
    {
      label: "mes actual elegido",
      node: (
        <FinanceMonthPicker
          months={MONTH_PICKER_MONTHS}
          activeMonthKey={MONTH_PICKER_CURRENT}
          currentMonthKey={MONTH_PICKER_CURRENT}
          locale="es-DO"
          onSelect={() => {}}
        />
      ),
    },
    {
      label: "otro mes elegido",
      node: (
        <FinanceMonthPicker
          months={MONTH_PICKER_MONTHS}
          activeMonthKey="2026-08"
          currentMonthKey={MONTH_PICKER_CURRENT}
          locale="es-DO"
          onSelect={() => {}}
        />
      ),
    },
  ],
}
