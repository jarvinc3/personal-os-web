import { formatWeekdayNarrowList } from "@/src/shared/lib/format/date-format"

type MonthPickerWeekdayHeaderProps = {
  locale: string
  weekStartsOn: number
}

export function MonthPickerWeekdayHeader({
  locale,
  weekStartsOn,
}: MonthPickerWeekdayHeaderProps) {
  const weekdayNames = formatWeekdayNarrowList(locale)

  return (
    <div className="grid grid-cols-7 gap-1.5" aria-hidden="true">
      {Array.from({ length: 7 }, (_, index) => (
        <span
          key={index}
          className="text-center text-[11px] leading-none text-muted-foreground"
        >
          {weekdayNames[(weekStartsOn + index) % 7]}
        </span>
      ))}
    </div>
  )
}
