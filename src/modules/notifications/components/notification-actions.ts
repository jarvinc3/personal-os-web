import { CheckCheckIcon } from "lucide-react"

import type { NotificationRecord } from "@/src/modules/notifications/types/notification.types"
import type { RowAction } from "@/src/shared/components/lists/row-actions"

type NotificationActionsInput = {
  notification: NotificationRecord
  markingRead: boolean
  onMarkRead: () => void
}

/** Las acciones de una notificación; una leída no tiene acciones propias. */
export function buildNotificationActions({
  notification,
  markingRead,
  onMarkRead,
}: NotificationActionsInput): RowAction[] {
  if (notification.isRead) {
    return []
  }

  return [
    {
      id: "mark-read",
      label: "Marcar como leída",
      icon: CheckCheckIcon,
      disabled: markingRead,
      quickAction: true,
      onSelect: onMarkRead,
    },
  ]
}
