"use client"

import { CalendarIcon } from "lucide-react"

import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger/form/ledger-form"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"

type CardStatementCycleDatesProps = {
  cycleEnd: string
  dueDate: string | null
}

export function CardStatementCycleDates({
  cycleEnd,
  dueDate,
}: CardStatementCycleDatesProps) {
  const formatLocale = useFormatLocale()
  return (
    <div className="flex gap-3">
      <CalendarIcon className="size-5 shrink-0 text-muted-foreground" />
      <div>
        <p className="font-semibold">
          Corte {formatCalendarDate(cycleEnd, formatLocale)}
        </p>
        <p className="text-sm text-muted-foreground">
          {dueDate
            ? `Vence ${formatCalendarDate(dueDate, formatLocale)}`
            : "Sin vencimiento"}
        </p>
      </div>
    </div>
  )
}
