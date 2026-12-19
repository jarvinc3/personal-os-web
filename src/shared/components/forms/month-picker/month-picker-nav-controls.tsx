import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
  type LucideIcon,
} from "lucide-react"

import { Button } from "@/src/shared/components/ui/button"

import {
  canShiftDays,
  canShiftMonth,
  shiftDays,
  shiftMonth,
} from "./lib/month-picker-dates"
import type {
  MonthPickerLabels,
  MonthPickerVariant,
} from "./month-picker.types"

type NavButtonProps = {
  label: string
  disabled: boolean
  onClick: () => void
  icon: LucideIcon
}

function NavButton({ label, disabled, onClick, icon: Icon }: NavButtonProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="size-9 rounded-full text-muted-foreground"
    >
      <Icon aria-hidden="true" />
    </Button>
  )
}

type MonthPickerNavControlsProps = {
  value: Date
  min?: Date
  max?: Date
  variant: MonthPickerVariant
  showMonthArrows: boolean
  labels: MonthPickerLabels
  placement: "prev" | "next" | "all"
  onNavigate: (next: Date, direction: -1 | 1) => void
}

/** Flechas de periodo: mes o semana, con las dobles de mes en la variante week. */
export function MonthPickerNavControls({
  value,
  min,
  max,
  variant,
  showMonthArrows,
  labels,
  placement,
  onNavigate,
}: MonthPickerNavControlsProps) {
  const isWeek = variant === "week"
  const simpleKind: "month" | "week" = isWeek ? "week" : "month"
  const prevDisabled =
    simpleKind === "month"
      ? !canShiftMonth({ value, delta: -1, min, max })
      : !canShiftDays({ value, amount: -7, min, max })
  const nextDisabled =
    simpleKind === "month"
      ? !canShiftMonth({ value, delta: 1, min, max })
      : !canShiftDays({ value, amount: 7, min, max })
  const prevLabel = simpleKind === "month" ? labels.prevMonth : labels.prevWeek
  const nextLabel = simpleKind === "month" ? labels.nextMonth : labels.nextWeek
  const showDouble = isWeek && showMonthArrows

  function navigate(kind: "month" | "week", delta: -1 | 1) {
    if (kind === "month") {
      onNavigate(shiftMonth({ value, delta, min, max }), delta)
      return
    }
    onNavigate(shiftDays({ value, amount: delta * 7, min, max }), delta)
  }

  const prevGroup = (
    <>
      {showDouble ? (
        <NavButton
          label={labels.prevMonth}
          disabled={!canShiftMonth({ value, delta: -1, min, max })}
          onClick={() => navigate("month", -1)}
          icon={ChevronsLeftIcon}
        />
      ) : null}
      <NavButton
        label={prevLabel}
        disabled={prevDisabled}
        onClick={() => navigate(simpleKind, -1)}
        icon={ChevronLeftIcon}
      />
    </>
  )

  const nextGroup = (
    <>
      <NavButton
        label={nextLabel}
        disabled={nextDisabled}
        onClick={() => navigate(simpleKind, 1)}
        icon={ChevronRightIcon}
      />
      {showDouble ? (
        <NavButton
          label={labels.nextMonth}
          disabled={!canShiftMonth({ value, delta: 1, min, max })}
          onClick={() => navigate("month", 1)}
          icon={ChevronsRightIcon}
        />
      ) : null}
    </>
  )

  if (placement === "prev") {
    return prevGroup
  }
  if (placement === "next") {
    return nextGroup
  }
  return (
    <>
      {prevGroup}
      {nextGroup}
    </>
  )
}
