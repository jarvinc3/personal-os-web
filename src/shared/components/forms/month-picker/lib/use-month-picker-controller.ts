import { useId, useRef, useState } from "react"

import type { MonthPickerVariant } from "@/src/shared/components/forms/month-picker/month-picker.types"

import {
  canShiftDays,
  canShiftMonth,
  clampDate,
  shiftDays,
  shiftMonth,
} from "./month-picker-dates"

export type MonthPickerController = {
  sheetOpen: boolean
  draft: Date
  sheetId: string
  navDirection: -1 | 0 | 1
  openSheet: () => void
  cancelSheet: () => void
  confirmSheet: () => void
  selectMonthSheet: () => void
  changeDraft: (next: Date) => void
  navigate: (next: Date, direction: -1 | 1) => void
  canSwipe: (direction: -1 | 1) => boolean
  swipe: (direction: -1 | 1) => void
}

type UseMonthPickerControllerInput = {
  value: Date
  onChange: (date: Date) => void
  onConfirm?: (date: Date) => void
  onSelectMonth?: (date: Date) => void
  onNavigate?: (date: Date) => void
  min?: Date
  max?: Date
  variant: MonthPickerVariant
}

/** Estado de la hoja, el borrador y los cambios de periodo del selector. */
export function useMonthPickerController({
  value,
  onChange,
  onConfirm,
  onSelectMonth,
  onNavigate,
  min,
  max,
  variant,
}: UseMonthPickerControllerInput): MonthPickerController {
  const [sheetOpen, setSheetOpen] = useState(false)
  const [draft, setDraft] = useState<Date>(() => clampDate(value, min, max))
  const openingValueRef = useRef<Date>(clampDate(value, min, max))
  const [navDirection, setNavDirection] = useState<-1 | 0 | 1>(0)
  const sheetId = useId()
  const isWeek = variant === "week"

  function openSheet() {
    const initialDraft = clampDate(value, min, max)
    openingValueRef.current = initialDraft
    setDraft(initialDraft)
    setSheetOpen(true)
  }

  function cancelSheet() {
    if (draft.getTime() !== openingValueRef.current.getTime()) {
      onChange(openingValueRef.current)
    }
    setSheetOpen(false)
  }

  function confirmSheet() {
    onConfirm?.(draft)
    setSheetOpen(false)
  }

  function selectMonthSheet() {
    onSelectMonth?.(draft)
    setSheetOpen(false)
  }

  function navigate(next: Date, direction: -1 | 1) {
    setNavDirection(direction)
    onChange(next)
    onNavigate?.(next)
  }

  function changeDraft(next: Date) {
    setDraft(next)
    setNavDirection(0)
    onChange(next)
  }

  function canSwipe(direction: -1 | 1): boolean {
    if (isWeek) {
      return canShiftDays({ value, amount: direction * 7, min, max })
    }
    return canShiftMonth({ value, delta: direction, min, max })
  }

  function swipe(direction: -1 | 1) {
    const next = isWeek
      ? shiftDays({ value, amount: direction * 7, min, max })
      : shiftMonth({ value, delta: direction, min, max })
    navigate(next, direction)
  }

  return {
    sheetOpen,
    draft,
    sheetId,
    navDirection,
    openSheet,
    cancelSheet,
    confirmSheet,
    selectMonthSheet,
    changeDraft,
    navigate,
    canSwipe,
    swipe,
  }
}
