import { getNotificationVisual } from "@/src/modules/notifications/lib/notification-visual"
import { notificationHref } from "@/src/modules/notifications/lib/links/notification-link"
import type { NotificationSocketPayload } from "@/src/modules/notifications/types/notification.types"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

function toNotificationRecord(payload: NotificationSocketPayload) {
  return {
    id: payload.id,
    userId: "",
    type: payload.type,
    channel: "IN_APP" as const,
    title: payload.title,
    body: payload.body,
    data: payload.data ?? {},
    isRead: false,
    scheduledAt: null,
    sentAt: null,
    createdAt: payload.createdAt,
  }
}

/**
 * Abre el destino después de la escritura que lo acompaña: una navegación
 * inmediata cancela la petición de marcar como leída.
 */
async function openAfterWrite({
  href,
  onView,
}: {
  href: string
  onView?: () => Promise<void>
}): Promise<void> {
  try {
    await onView?.()
  } finally {
    window.location.href = href
  }
}

export function showInAppNotificationToast({
  payload,
  onView,
}: {
  payload: NotificationSocketPayload
  onView?: () => Promise<void>
}) {
  const notification = toNotificationRecord(payload)
  const visual = getNotificationVisual(notification)

  appToast.info({
    text1: payload.title,
    text2: payload.body,
    duration: 5000,
    accent: visual.accent,
    action: {
      label: "Ver",
      onClick: () => {
        void openAfterWrite({
          href:
            notificationHref({
              notification,
              pathname: window.location.pathname,
            }) ?? APP_ROUTES.app.notifications,
          onView,
        })
      },
    },
  })
}
