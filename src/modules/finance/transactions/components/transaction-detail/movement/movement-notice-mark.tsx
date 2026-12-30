import type { LucideIcon } from "lucide-react"

type MovementNoticeMarkProps = {
  icon: LucideIcon
  label: string
}

/** Aviso junto al monto, con la misma forma que `TransactionStatusMark`. */
export function MovementNoticeMark({
  icon: Icon,
  label,
}: MovementNoticeMarkProps) {
  return (
    <span
      title={label}
      role="img"
      className="inline-flex shrink-0"
      aria-label={label}
    >
      <Icon className="size-4 text-warning" aria-hidden />
    </span>
  )
}
