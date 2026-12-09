"use client"

import { Fragment } from "react"
import { usePathname } from "next/navigation"

import type { NotificationListSection } from "@/src/modules/notifications/lib/group-notifications-by-date"
import { notificationHref } from "@/src/modules/notifications/lib/links/notification-link"
import { NotificationRow } from "@/src/modules/notifications/components/notification-row"
import type { NotificationRecord } from "@/src/modules/notifications/types/notification.types"
import { Card } from "@/src/shared/components/ui/card"
import { ItemGroup, ItemSeparator } from "@/src/shared/components/ui/item"

type NotificationGroupListProps = {
  sections: NotificationListSection[]
  onPress: (notification: NotificationRecord) => void
}

export function NotificationGroupList({
  sections,
  onPress,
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
                  <NotificationRow
                    notification={item}
                    onPress={() => onPress(item)}
                    href={notificationHref({ notification: item, pathname })}
                  />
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
