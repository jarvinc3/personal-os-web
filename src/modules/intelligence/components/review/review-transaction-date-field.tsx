import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import { DateWheels } from "@/src/shared/components/forms/wheel-picker"
import { WheelField } from "@/src/shared/components/forms/wheel-field"
import { Button } from "@/src/shared/components/ui/button"
import { formatDate } from "@/src/shared/lib/format/date-format"
import { CalendarDays, Check, X } from "lucide-react"

type ReviewTransactionDateFieldProps = {
  value: string
  onChange: (value: string) => void
  onClear: () => void
}

export function ReviewTransactionDateField({
  value,
  onChange,
  onClear,
}: ReviewTransactionDateFieldProps) {
  const formatLocale = useFormatLocale()

  return (
    <WheelField
      label="Fecha (opcional)"
      valueLabel={value ? formatDate(value, formatLocale) : "Sin fecha"}
      icon={CalendarDays}
      footer={(close) => (
        <div className="mt-3 flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => {
              onClear()
              close()
            }}
          >
            <X className="size-4" aria-hidden="true" /> Sin fecha
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="ml-auto"
            disabled={!value}
            onClick={close}
          >
            <Check className="size-4" aria-hidden="true" /> Listo
          </Button>
        </div>
      )}
    >
      <DateWheels value={value} onChange={onChange} />
    </WheelField>
  )
}
