import {
  emailSocketStatusLabel,
  emailSocketStatusText,
  type EmailSocketStatus,
} from "@/src/modules/intelligence/lib/intelligence-labels"
import { Badge } from "@/src/shared/components/ui/badge"
import { LoaderCircle, Wifi, WifiOff, type LucideIcon } from "lucide-react"

const EMAIL_SOCKET_ICONS = {
  connected: Wifi,
  connecting: LoaderCircle,
  disconnected: WifiOff,
} satisfies Record<EmailSocketStatus, LucideIcon>

const EMAIL_SOCKET_ICON_CLASSES = {
  connected: "size-3.5 text-emerald-600",
  connecting: "size-3.5 animate-spin",
  disconnected: "size-3.5 text-muted-foreground",
} satisfies Record<EmailSocketStatus, string>

type EmailSocketBadgeProps = {
  status: EmailSocketStatus
}

/** Live channel of the email sync, with its label and icon. */
export function EmailSocketBadge({ status }: EmailSocketBadgeProps) {
  const StatusIcon = EMAIL_SOCKET_ICONS[status]

  return (
    <Badge
      variant="outline"
      className="gap-1.5"
      aria-live="polite"
      aria-label={emailSocketStatusLabel(status)}
      title={emailSocketStatusLabel(status)}
    >
      <StatusIcon
        className={EMAIL_SOCKET_ICON_CLASSES[status]}
        aria-hidden="true"
      />
      {emailSocketStatusText(status)}
    </Badge>
  )
}
