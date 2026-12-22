"use client"

import { useMemo } from "react"

import { DEFAULT_LOCALE } from "@/src/shared/constants/locales"
import {
  formatMonthYearLabel,
  formatWeekRangeLabel,
} from "@/src/shared/lib/format/date-format"
import { cn } from "@/src/shared/lib/utils"

import {
  buildMonthGrid,
  buildWeekDays,
  DAY_MS,
  startOfWeek,
} from "./lib/month-picker-dates"
import { useMonthPickerController } from "./lib/use-month-picker-controller"
import { MonthPickerCalendar } from "./month-picker-calendar"
import { MonthPickerHeader } from "./month-picker-header"
import { MonthPickerSheet } from "./month-picker-sheet"
import {
  DEFAULT_MONTH_PICKER_LABELS,
  type MonthPickerProps,
} from "./month-picker.types"

function calendarLabelFor({
  isWeek,
  weekStart,
  weekDays,
  locale,
  monthYearLabel,
}: {
  isWeek: boolean
  weekStart: Date
  weekDays: readonly Date[]
  locale: string
  monthYearLabel: string
}): string {
  if (!isWeek) {
    return monthYearLabel
  }
  return formatWeekRangeLabel({
    start: weekStart,
    end: weekDays[6] ?? weekStart,
    locale,
  })
}

/**
 * Selector de fecha con variantes de calendario.
 *
 * - default: mes y año; las flechas cambian de mes y el disparador abre la hoja.
 * - week: 7 casillas de la semana; las flechas cambian de semana y las dobles
 *   (showMonthArrows) cambian de mes.
 * - month: cuadrícula del mes por semanas; las flechas cambian de mes.
 *
 * En week y month, el swipe horizontal sobre las casillas cambia de semana o
 * de mes. El disparador abre una hoja con ruedas de día, mes y año: los cambios
 * se emiten en vivo con onChange, Confirmar entrega onConfirm y Cancelar o
 * cerrar la hoja revierte a la fecha que había al abrir. El cambio de periodo
 * por flechas o swipe también avisa por onNavigate. Sin min/max, la rueda de
 * años recorre de 1900 a 2100.
 */
export function MonthPicker({
  value,
  onChange,
  onConfirm,
  onSelectMonth,
  onNavigate,
  min,
  max,
  locale = DEFAULT_LOCALE,
  weekStartsOn = 0,
  variant = "default",
  align = "start",
  dayStyle = "filled",
  getDayItems,
  indicator = "dots",
  renderDayContent,
  showMonthArrows = true,
  showNavControls = true,
  labels,
  className,
}: MonthPickerProps) {
  const messages = useMemo(
    () => ({ ...DEFAULT_MONTH_PICKER_LABELS, ...labels }),
    [labels]
  )
  const controller = useMonthPickerController({
    value,
    onChange,
    onConfirm,
    onSelectMonth,
    onNavigate,
    min,
    max,
    variant,
  })
  const isWeek = variant === "week"
  const weekStart = startOfWeek(value, weekStartsOn)
  const weekDays = buildWeekDays(weekStart)
  const monthYearLabel = formatMonthYearLabel(value, locale)
  const navKey = isWeek
    ? Math.round(weekStart.getTime() / DAY_MS)
    : value.getFullYear() * 12 + value.getMonth()
  const calendarLabel = calendarLabelFor({
    isWeek,
    weekStart,
    weekDays,
    locale,
    monthYearLabel,
  })

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <MonthPickerHeader
        value={value}
        min={min}
        max={max}
        monthYearLabel={monthYearLabel}
        variant={variant}
        align={align}
        showMonthArrows={showMonthArrows}
        showNavControls={showNavControls}
        labels={messages}
        navDirection={controller.navDirection}
        sheetOpen={controller.sheetOpen}
        sheetId={controller.sheetId}
        onOpenSheet={controller.openSheet}
        onNavigate={controller.navigate}
      />
      {variant !== "default" ? (
        <MonthPickerCalendar
          key={`${variant}-${navKey}`}
          variant={variant}
          value={value}
          min={min}
          max={max}
          weekStartsOn={weekStartsOn}
          weekStart={weekStart}
          weekDays={weekDays}
          monthRows={buildMonthGrid(value, weekStartsOn)}
          locale={locale}
          dayStyle={dayStyle}
          indicator={indicator}
          getDayItems={getDayItems}
          renderDayContent={renderDayContent}
          navDirection={controller.navDirection}
          canSwipe={controller.canSwipe}
          onSwipe={controller.swipe}
          onSelect={onChange}
          ariaLabel={calendarLabel}
        />
      ) : null}
      <MonthPickerSheet
        id={controller.sheetId}
        open={controller.sheetOpen}
        draft={controller.draft}
        min={min}
        max={max}
        locale={locale}
        labels={messages}
        onDraftChange={controller.changeDraft}
        onCancel={controller.cancelSheet}
        onConfirm={controller.confirmSheet}
        onSelectMonth={onSelectMonth ? controller.selectMonthSheet : undefined}
      />
    </div>
  )
}

export type {
  DayItem,
  MonthPickerAlign,
  MonthPickerDayStyle,
  MonthPickerIndicator,
  MonthPickerLabels,
  MonthPickerProps,
  MonthPickerVariant,
} from "./month-picker.types"
export default MonthPicker
