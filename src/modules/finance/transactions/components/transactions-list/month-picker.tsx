"use client"

import { format } from "date-fns"
import { useLayoutEffect, useRef } from "react"

import {
  monthKey,
  type MonthKey,
  type YearMonth,
} from "@/src/modules/finance/shared/lib/ledger/timeline/month-window"
import {
  centeredScrollLeft,
  monthPickerScrollBehavior,
} from "@/src/modules/finance/transactions/lib/transaction/month-picker-scroll"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/src/shared/components/ui/toggle-group"
import { shortMonthLabel } from "@/src/shared/lib/format/date-format"
import { cn } from "@/src/shared/lib/utils"

const SELECTED_CHIP_SELECTOR = '[aria-pressed="true"]'

function formatMonthPickerChip(date: Date, locale: string): string {
  return `${shortMonthLabel(date, locale)} ${format(date, "yy")}`.toUpperCase()
}

function scrollChipIntoCenter(input: {
  list: HTMLElement
  chip: HTMLElement
  behavior: ScrollBehavior
}) {
  const { list, chip, behavior } = input
  const listRect = list.getBoundingClientRect()
  const chipRect = chip.getBoundingClientRect()
  const left = centeredScrollLeft({
    listScrollLeft: list.scrollLeft,
    listLeft: listRect.left,
    listWidth: list.clientWidth,
    chipLeft: chipRect.left,
    chipWidth: chip.clientWidth,
  })
  list.scrollTo({ left, behavior })
}

type FinanceMonthPickerProps = {
  months: YearMonth[]
  activeMonthKey: MonthKey
  currentMonthKey: MonthKey
  locale: string
  onSelect: (key: MonthKey) => void
}

export function FinanceMonthPicker({
  months,
  activeMonthKey,
  currentMonthKey,
  locale,
  onSelect,
}: FinanceMonthPickerProps) {
  const listRef = useRef<HTMLDivElement>(null)
  const hasCentered = useRef(false)

  useLayoutEffect(() => {
    const list = listRef.current
    const chip = list?.querySelector<HTMLElement>(SELECTED_CHIP_SELECTOR)
    if (!list || !chip) {
      return
    }
    scrollChipIntoCenter({
      list,
      chip,
      behavior: monthPickerScrollBehavior(hasCentered.current),
    })
    hasCentered.current = true
  }, [activeMonthKey])

  return (
    <ToggleGroup
      ref={listRef}
      value={[activeMonthKey]}
      onValueChange={(next) => {
        if (next.length > 0) {
          onSelect(next[0])
        }
      }}
      variant="outline"
      size="sm"
      aria-label="Meses"
      data-sidebar-swipe-ignore=""
      className="mx-2 w-auto snap-x snap-mandatory scrollbar-none justify-start gap-2 overflow-x-auto md:mx-0"
    >
      {months.map((slot) => {
        const key = monthKey(slot.year, slot.month)
        const date = new Date(slot.year, slot.month - 1, 1)
        const selected = key === activeMonthKey
        const isCurrent = key === currentMonthKey
        return (
          <ToggleGroupItem
            key={key}
            value={key}
            aria-current={isCurrent ? "date" : undefined}
            title={isCurrent ? "Mes actual" : undefined}
            onMouseDown={(event) => event.preventDefault()}
            className={cn(
              "shrink-0 snap-center rounded-full px-3 text-xs font-semibold tracking-wide",
              !selected && isCurrent && "ring-2 ring-primary ring-inset"
            )}
          >
            {formatMonthPickerChip(date, locale)}
          </ToggleGroupItem>
        )
      })}
    </ToggleGroup>
  )
}
