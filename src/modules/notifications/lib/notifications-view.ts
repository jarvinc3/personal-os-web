import type { ModuleSlug } from "@/src/modules/settings"
import type {
  NotificationReadFilter,
  NotificationRecord,
} from "@/src/modules/notifications/types/notification.types"
import {
  MODULE_SLUGS_ORDER,
  parseModuleSlugFromNotificationData,
} from "@/src/shared/constants/module-registry"

/** Cuántas notificaciones trae cada tanda de la lista. */
export const NOTIFICATION_PAGE_SIZE = 20

/**
 * Las apps que se pueden filtrar: todas las del registro, no solo las que ya
 * trajo la primera tanda, para que un aviso viejo de otra app sea alcanzable.
 */
export const NOTIFICATION_MODULE_OPTIONS: readonly ModuleSlug[] =
  MODULE_SLUGS_ORDER

export function notificationModuleFilter(
  requestedModule: ModuleSlug | null,
  options: readonly ModuleSlug[]
): ModuleSlug | null {
  return requestedModule && options.includes(requestedModule)
    ? requestedModule
    : null
}

export function notificationsForModule(
  notifications: readonly NotificationRecord[],
  moduleFilter: ModuleSlug | null
): NotificationRecord[] {
  if (!moduleFilter) {
    return [...notifications]
  }
  return notifications.filter(
    (notification) =>
      parseModuleSlugFromNotificationData(notification.data) === moduleFilter
  )
}

/** La pestaña «No leídas» ya viene filtrada del servidor; el resto se filtra aquí. */
export function notificationsForReadFilter(
  notifications: readonly NotificationRecord[],
  readFilter: NotificationReadFilter
): NotificationRecord[] {
  if (readFilter === "unread") {
    return notifications.filter((notification) => !notification.isRead)
  }
  if (readFilter === "read") {
    return notifications.filter((notification) => notification.isRead)
  }
  return [...notifications]
}

/**
 * Los parámetros de la lista. La pestaña «No leídas» la filtra el servidor
 * (`unreadOnly`), así que trae las no leídas aunque no estén en la primera
 * tanda; el resto de pestañas pide la lista completa.
 */
export function notificationListParams({
  readFilter,
  cursor,
}: {
  readFilter: NotificationReadFilter
  cursor: string | undefined
}): URLSearchParams {
  const params = new URLSearchParams({
    channel: "IN_APP",
    limit: String(NOTIFICATION_PAGE_SIZE),
  })
  if (readFilter === "unread") {
    params.set("unreadOnly", "true")
  }
  if (cursor) {
    params.set("cursor", cursor)
  }
  return params
}
