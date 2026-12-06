import { todayDay } from "@/src/modules/intelligence/lib/review/review-filter-confidence"
import { formatReviewDay } from "@/src/modules/intelligence/lib/review/review-queue-filters"
import { DateWheels } from "@/src/shared/components/forms/wheel-picker"
import { WheelField } from "@/src/shared/components/forms/wheel-field"
import { Button } from "@/src/shared/components/ui/button"
import { CalendarDaysIcon, CheckIcon, XIcon } from "lucide-react"

type ReviewDateFieldProps = {
  label: string
  value: string
  locale: string
  onChange: (day: string) => void
}

export function ReviewDateField({
  label,
  value,
  locale,
  onChange,
}: ReviewDateFieldProps) {
  return (
    <WheelField
      label={label}
      valueLabel={value ? formatReviewDay(value, locale) : "Sin fecha"}
      icon={CalendarDaysIcon}
      footer={(close) => (
        <div className="mt-3 flex w-full items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={!value}
            onClick={() => {
              onChange("")
              close()
            }}
          >
            <XIcon data-icon="inline-start" /> Sin fecha
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="ml-auto"
            onClick={close}
          >
            <CheckIcon data-icon="inline-start" /> Listo
          </Button>
        </div>
      )}
    >
      <DateWheels
        value={value || todayDay()}
        onChange={onChange}
        maxYear={new Date().getFullYear() + 1}
      />
    </WheelField>
  )
}
