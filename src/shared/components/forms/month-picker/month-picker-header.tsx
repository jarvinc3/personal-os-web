import { ChevronDownIcon } from "lucide-react"

import { Button } from "@/src/shared/components/ui/button"
import { cn } from "@/src/shared/lib/utils"

import { monthPickerEnterAnimationClass } from "./lib/month-picker-motion"
import { MonthPickerNavControls } from "./month-picker-nav-controls"
import type {
  MonthPickerAlign,
  MonthPickerLabels,
  MonthPickerVariant,
} from "./month-picker.types"

type MonthPickerHeaderProps = {
  value: Date
  min?: Date
  max?: Date
  monthYearLabel: string
  variant: MonthPickerVariant
  align: MonthPickerAlign
  showMonthArrows: boolean
  showNavControls: boolean
  labels: MonthPickerLabels
  navDirection: -1 | 0 | 1
  sheetOpen: boolean
  sheetId: string
  onOpenSheet: () => void
  onNavigate: (next: Date, direction: -1 | 1) => void
}

/** Cabecera del selector: mes y año, flechas de periodo y disparador de la hoja. */
export function MonthPickerHeader({
  value,
  min,
  max,
  monthYearLabel,
  variant,
  align,
  showMonthArrows,
  showNavControls,
  labels,
  navDirection,
  sheetOpen,
  sheetId,
  onOpenSheet,
  onNavigate,
}: MonthPickerHeaderProps) {
  const navProps = {
    value,
    min,
    max,
    variant,
    showMonthArrows,
    labels,
    onNavigate,
  }

  const trigger = (
    <Button
      type="button"
      variant="ghost"
      aria-label={`${labels.open}: ${monthYearLabel}`}
      aria-haspopup="dialog"
      aria-expanded={sheetOpen}
      aria-controls={sheetId}
      onClick={onOpenSheet}
      className="h-auto gap-1 rounded-lg px-2 py-1 text-lg font-semibold text-foreground"
    >
      <span
        key={monthYearLabel}
        className={cn(
          "inline-block",
          monthPickerEnterAnimationClass(navDirection)
        )}
      >
        {monthYearLabel}
      </span>
      <ChevronDownIcon
        aria-hidden="true"
        className={cn(
          "size-4 text-muted-foreground transition-transform duration-200 ease-out motion-reduce:transition-none",
          sheetOpen && "rotate-180"
        )}
      />
    </Button>
  )

  if (align === "center") {
    return (
      <div className="grid grid-cols-[auto_1fr_auto] items-center gap-2">
        <div className="flex items-center">
          {showNavControls ? (
            <MonthPickerNavControls {...navProps} placement="prev" />
          ) : null}
        </div>
        <div className="flex justify-center">{trigger}</div>
        <div className="flex items-center">
          {showNavControls ? (
            <MonthPickerNavControls {...navProps} placement="next" />
          ) : null}
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-center justify-between gap-2">
      {trigger}
      {showNavControls ? (
        <div className="flex items-center">
          <MonthPickerNavControls {...navProps} placement="all" />
        </div>
      ) : null}
    </div>
  )
}
