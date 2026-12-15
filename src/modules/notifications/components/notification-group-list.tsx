"use client"

import { Fragment } from "react"
import { usePathname } from "next/navigation"

import type { NotificationListSection } from "@/src/modules/notifications/lib/group-notifications-by-date"
import { notificationHref } from "@/src/modules/notifications/lib/links/notification-link"
import { NotificationRow } from "@/src/modules/notifications/components/notification-row"
import { buildNotificationActions } from "@/src/modules/notifications/components/notification-actions"
import type { NotificationRecord } from "@/src/modules/notifications/types/notification.types"
import { RowActionSurface } from "@/src/shared/components/lists/row-actions"
import { Card } from "@/src/shared/components/ui/card"
import { ItemGroup, ItemSeparator } from "@/src/shared/components/ui/item"

type NotificationGroupListProps = {
  sections: NotificationListSection[]
  onPress: (notification: NotificationRecord) => void
  markRead: {
    onMarkRead: (notification: NotificationRecord) => void
    pendingId: string | null
  }
}

export function NotificationGroupList({
  sections,
  onPress,
  markRead,
}: NotificationGroupListProps) {
  const pathname = usePathname()
  return (
    <div className="flex flex-col gap-4">
      {sections.map((section) => (
        <div key={section.key} className="flex flex-col">
          <h2 className="px-1 pt-2 pb-2 text-sm font-medium text-muted-foreground">
            {section.title}
          </h2>
          <Card className="gap-0 bg-card py-0">
            <ItemGroup className="gap-0">
              {section.data.map((item, index) => (
                <Fragment key={item.id}>
                  <RowActionSurface
                    actions={buildNotificationActions({
                      notification: item,
                      markingRead: markRead.pendingId === item.id,
                      onMarkRead: () => markRead.onMarkRead(item),
                    })}
                  >
                    <NotificationRow
                      notification={item}
                      onPress={() => onPress(item)}
                      href={notificationHref({ notification: item, pathname })}
                    />
                  </RowActionSurface>
                  {index < section.data.length - 1 ? (
                    <ItemSeparator className="my-0" />
                  ) : null}
                </Fragment>
              ))}
            </ItemGroup>
          </Card>
        </div>
      ))}
    </div>
  )
}
