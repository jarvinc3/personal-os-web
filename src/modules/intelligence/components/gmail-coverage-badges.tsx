import type { IntelligenceGmailView } from "@/src/modules/intelligence/lib/gmail-dashboard-view"
import { Badge } from "@/src/shared/components/ui/badge"
import { formatDate } from "@/src/shared/lib/date-format"
import { CalendarDays, Clock3, Mail } from "lucide-react"

type GmailCoverageBadgesProps = {
  view: IntelligenceGmailView
  formatLocale: string
}

/** Imported, recent and import-window coverage of the mailbox. */
export function GmailCoverageBadges({
  view,
  formatLocale,
}: GmailCoverageBadgesProps) {
  const { coverage } = view

  return (
    <div
      className="flex flex-wrap gap-2"
      aria-label="Resumen de cobertura del correo"
    >
      <Badge variant="outline">
        <Mail data-icon="inline-start" />
        {coverage.importedMessages} correos
      </Badge>

      <Badge variant="outline">
        Primer correo ·{" "}
        {coverage.firstMessageAt
          ? formatDate(coverage.firstMessageAt, formatLocale)
          : "Sin dato"}
      </Badge>

      <Badge variant="outline">
        Más reciente ·{" "}
        {coverage.latestMessageAt
          ? formatDate(coverage.latestMessageAt, formatLocale)
          : "Sin dato"}
      </Badge>

      <Badge variant="outline">
        <Clock3 data-icon="inline-start" />
        {coverage.recentMessages} en 30 días
      </Badge>

      <Badge variant={view.importVariant}>
        <CalendarDays data-icon="inline-start" />
        {coverage.initialSyncCompleted
          ? `Histórico inicial completo ${view.importScope}`
          : `Importando ${view.importScope}`}
      </Badge>
    </div>
  )
}
