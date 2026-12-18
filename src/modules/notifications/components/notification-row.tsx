"use client"

import { getNotificationVisual } from "@/src/modules/notifications/lib/notification-visual"
import type { NotificationRecord } from "@/src/modules/notifications/types/notification.types"
import {
  PendingSurface,
  usePendingNavigation,
} from "@/src/shared/components/shell/navigation-pending"
import { IconBadge } from "@/src/shared/components/data-display/icon-badge"
import { formatNotificationListTime } from "@/src/shared/lib/format/date-format"
import { cn } from "@/src/shared/lib/utils"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"

type NotificationRowProps = {
  notification: NotificationRecord
  onPress: () => void
  href?: string
}

export function NotificationRow({
  notification,
  onPress,
  href,
}: NotificationRowProps) {
  const { navigate, isPending } = usePendingNavigation()
  const locale = useFormatLocale()
  const visual = getNotificationVisual(notification)
  const timeLabel = formatNotificationListTime(notification.createdAt, locale)
  const Icon = visual.icon

  const handlePress = () => {
    onPress()
    if (href) {
      navigate(href)
    }
  }

  return (
    <Item
      variant="plain"
      render={
        <button
          type="button"
          onClick={handlePress}
          disabled={isPending}
          aria-busy={isPending || undefined}
        />
      }
      className={cn(
        "relative flex-nowrap items-center gap-3 px-4 py-4",
        !notification.isRead ? "bg-muted" : "border"
      )}
    >
      <ItemMedia>
        <IconBadge icon={Icon ?? undefined} color={visual.accent}>
          {visual.emoji ? (
            <span className="text-[22px] leading-none" aria-hidden>
              {visual.emoji}
            </span>
          ) : undefined}
        </IconBadge>
      </ItemMedia>

      <ItemContent className="self-stretch pr-1 text-left">
        <ItemTitle
          className={cn(
            "text-base text-foreground",
            !notification.isRead && "font-semibold"
          )}
        >
          {notification.title}
        </ItemTitle>
        <ItemDescription className="leading-5">
          {notification.body}
        </ItemDescription>
      </ItemContent>

      <ItemActions className="min-w-18 flex-col items-end gap-2 self-stretch">
        <span className="text-xs text-muted-foreground">{timeLabel}</span>
        <span
          className={cn(
            "size-2.5",
            !notification.isRead && "rounded-full bg-primary"
          )}
        >
          {!notification.isRead ? (
            <span className="sr-only">No leída</span>
          ) : null}
        </span>
      </ItemActions>
      {isPending ? <PendingSurface /> : null}
    </Item>
  )
}
