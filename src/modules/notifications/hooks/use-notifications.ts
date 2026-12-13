"use client"

import { apiGet } from "@/src/config/api-client"
import { notificationListParams } from "@/src/modules/notifications/lib/notifications-view"
import type {
  NotificationReadFilter,
  PaginatedNotifications,
} from "@/src/modules/notifications/types/notification.types"
import { API_ENDPOINTS } from "@/src/shared/constants/api-endpoints"
import { useAppStore } from "@/src/shared/store/app-store"
import { useInfiniteQuery } from "@tanstack/react-query"

export const NOTIFICATIONS_QUERY_KEY = ["notifications", "list"] as const

/** Cada pestaña tiene su propia lista: la de «No leídas» la filtra el servidor. */
export function notificationsQueryKey(readFilter: NotificationReadFilter) {
  return [...NOTIFICATIONS_QUERY_KEY, readFilter] as const
}

export function useNotifications(readFilter: NotificationReadFilter) {
  const session = useAppStore((state) => state.session)

  return useInfiniteQuery({
    queryKey: notificationsQueryKey(readFilter),
    queryFn: ({ pageParam }) => {
      const params = notificationListParams({
        readFilter,
        cursor: pageParam,
      })
      return apiGet<PaginatedNotifications>(
        `${API_ENDPOINTS.NOTIFICATIONS.LIST}?${params.toString()}`
      )
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    enabled: Boolean(session),
    staleTime: 1000 * 15,
    refetchOnWindowFocus: true,
  })
}
