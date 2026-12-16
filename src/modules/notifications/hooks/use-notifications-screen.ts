"use client"

import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
} from "@/src/modules/notifications/hooks/use-mark-notification-read"
import { useNotificationPreferences } from "@/src/modules/notifications/hooks/use-notification-preferences"
import { useNotificationPreferenceToggle } from "@/src/modules/notifications/hooks/use-notification-preference-toggle"
import { useNotifications } from "@/src/modules/notifications/hooks/use-notifications"
import { useUnreadNotificationCount } from "@/src/modules/notifications/hooks/use-unread-notification-count"
import { groupNotificationsByDate } from "@/src/modules/notifications/lib/group-notifications-by-date"
import {
  NOTIFICATION_MODULE_OPTIONS,
  notificationModuleFilter,
  notificationsForModule,
  notificationsForReadFilter,
} from "@/src/modules/notifications/lib/notifications-view"
import type {
  NotificationReadFilter,
  NotificationRecord,
} from "@/src/modules/notifications/types/notification.types"
import type { ModuleSlug } from "@/src/modules/settings"
import { usePicker } from "@/src/shared/hooks/use-picker"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import { resolveInfiniteListErrorState } from "@/src/shared/lib/feedback/infinite-list-error"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import { useCallback, useState } from "react"

export function useNotificationsScreen() {
  const locale = useFormatLocale()
  const { isInAppEnabled } = useNotificationPreferences()
  const unreadQuery = useUnreadNotificationCount()
  const markReadMutation = useMarkNotificationRead()
  const { mutateAsync: markAllAsRead, isPending: isMarkAllPending } =
    useMarkAllNotificationsRead()
  const handlePreferenceToggle = useNotificationPreferenceToggle()
  const { open: preferencesOpen, setOpen: setPreferencesOpen } = useSheetParam(
    "notification-preferences-sheet"
  )
  const { picker, openPicker, closeHandlerFor } = usePicker<
    "none" | "quiet-hours"
  >("none")
  const [readFilter, setReadFilter] = useState<NotificationReadFilter>("all")
  const [requestedModuleFilter, setRequestedModuleFilter] =
    useState<ModuleSlug | null>(null)

  // La lista cambia con la pestaña: «No leídas» la filtra el servidor.
  const notificationsQuery = useNotifications(readFilter)
  const notifications =
    notificationsQuery.data?.pages.flatMap((page) => page.items) ?? []
  const notificationsErrorState = resolveInfiniteListErrorState({
    hasError: notificationsQuery.isError,
    itemCount: notifications.length,
  })
  const moduleOptions = NOTIFICATION_MODULE_OPTIONS
  const moduleFilter = notificationModuleFilter(
    requestedModuleFilter,
    moduleOptions
  )
  const scopedNotifications = notificationsForModule(
    notifications,
    moduleFilter
  )
  const visibleNotifications = notificationsForReadFilter(
    scopedNotifications,
    readFilter
  )
  const sections = groupNotificationsByDate(visibleNotifications, locale)

  const handleModuleFilterChange = useCallback((slug: ModuleSlug) => {
    setRequestedModuleFilter((current) => (current === slug ? null : slug))
  }, [])

  const handleMarkAllRead = useCallback(() => {
    void markAllAsRead()
  }, [markAllAsRead])

  const handleMarkNotificationRead = useCallback(
    (notification: NotificationRecord) => {
      if (!notification.isRead) {
        void markReadMutation.mutateAsync(notification.id)
      }
    },
    [markReadMutation]
  )

  const handleNotificationPress = useCallback(
    (notification: NotificationRecord) => {
      handleMarkNotificationRead(notification)
    },
    [handleMarkNotificationRead]
  )

  return {
    isInAppEnabled,
    notificationsQuery,
    notificationsErrorState,
    notificationsCount: notifications.length,
    sections,
    readFilter,
    setReadFilter,
    moduleOptions,
    moduleFilter,
    handleModuleFilterChange,
    unreadCount: isInAppEnabled ? (unreadQuery.data?.count ?? 0) : 0,
    handleNotificationPress,
    markRead: {
      onMarkRead: handleMarkNotificationRead,
      pendingId: markReadMutation.isPending
        ? (markReadMutation.variables ?? null)
        : null,
    },
    handleMarkAllRead,
    markAllPending: isMarkAllPending,
    preferencesOpen,
    setPreferencesOpen,
    picker,
    openPicker,
    closeHandlerFor,
    handlePreferenceToggle,
  }
}
