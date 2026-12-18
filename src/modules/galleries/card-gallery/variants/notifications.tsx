import { NotificationRow } from "@/src/modules/notifications/components/notification-row"
import {
  galleryReadNotification,
  galleryUnreadNotification,
} from "@/src/modules/galleries/card-gallery/fixtures/notifications"
import type { GalleryVariant } from "@/src/modules/galleries/card-gallery/variants/types"

/** Fila de notificación existente, leída y no leída (#272). */
export const notificationVariants: readonly GalleryVariant[] = [
  {
    id: "notificacion-no-leida",
    label: "No leída",
    propLabel: "isRead = false",
    height: "≈ 88 px",
    render: ({ notifyTap }) => (
      <NotificationRow
        notification={galleryUnreadNotification}
        onPress={notifyTap}
      />
    ),
  },
  {
    id: "notificacion-leida",
    label: "Leída",
    propLabel: "isRead = true",
    height: "≈ 88 px",
    render: ({ notifyTap }) => (
      <NotificationRow
        notification={galleryReadNotification}
        onPress={notifyTap}
      />
    ),
  },
]
