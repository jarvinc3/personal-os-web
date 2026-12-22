import type { ReactNode } from "react"

export type MonthPickerVariant = "default" | "week" | "month"
export type MonthPickerAlign = "start" | "center"
/** filled: casillas con borde y fondo. outline: solo borde. ghost: sin borde ni fondo. */
export type MonthPickerDayStyle = "filled" | "outline" | "ghost"
/** dots: puntos de color. avatars: avatares apilados o con badge "+N". */
export type MonthPickerIndicator = "dots" | "avatars"

/** Elemento que aparece en un día (evento, tarea, persona, etc.). */
export type DayItem = {
  id: string
  label?: string
  /** Color del punto o del fondo del avatar sin imagen. */
  color?: string
  imageUrl?: string
}

export type MonthPickerLabels = {
  open: string
  prevMonth: string
  nextMonth: string
  prevWeek: string
  nextWeek: string
  title: string
  cancel: string
  confirm: string
  selectMonth: string
  day: string
  month: string
  year: string
}

export const DEFAULT_MONTH_PICKER_LABELS: MonthPickerLabels = {
  open: "Seleccionar fecha",
  prevMonth: "Mes anterior",
  nextMonth: "Mes siguiente",
  prevWeek: "Semana anterior",
  nextWeek: "Semana siguiente",
  title: "Seleccionar fecha",
  cancel: "Cancelar",
  confirm: "Confirmar",
  selectMonth: "Ir al mes",
  day: "Día",
  month: "Mes",
  year: "Año",
}

export type MonthPickerProps = {
  value: Date
  onChange: (date: Date) => void
  onConfirm?: (date: Date) => void
  /** Acción opcional de la hoja para ir al mes del borrador sin confirmar el día. */
  onSelectMonth?: (date: Date) => void
  /** Flechas y swipe de periodo; la hoja solo emite onChange y onConfirm. */
  onNavigate?: (date: Date) => void
  min?: Date
  max?: Date
  /** Locale para nombres de meses y días. */
  locale?: string
  /** 0 = domingo, 1 = lunes, ... */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  variant?: MonthPickerVariant
  /** start: mes y año a la izquierda. center: mes y año centrado con flechas a ambos lados. */
  align?: MonthPickerAlign
  /** Estilo de las casillas de días. */
  dayStyle?: MonthPickerDayStyle
  /** Elementos por día del mes actual (puntos o avatares). */
  getDayItems?: (date: Date) => readonly DayItem[]
  /** Cómo se muestran los elementos de getDayItems. */
  indicator?: MonthPickerIndicator
  /** Contenido libre bajo el número del día. Reemplaza a getDayItems/indicator si se pasa. */
  renderDayContent?: (date: Date) => ReactNode
  /** Solo variant="week": muestra las flechas dobles que cambian de mes. */
  showMonthArrows?: boolean
  /** Muestra las flechas de periodo en la cabecera; por defecto sí. */
  showNavControls?: boolean
  labels?: Partial<MonthPickerLabels>
  className?: string
}
