import { NotificationBell } from "@/src/shared/components/shell/header/notification-bell"
import { useSidebar } from "@/src/shared/components/ui/sidebar"
import type { ReactNode } from "react"
import { Button } from "@/src/shared/components/ui/button"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/src/shared/components/ui/avatar"
import { useAppStore } from "@/src/shared/store/app-store"
import { PanelLeftIcon } from "lucide-react"

type PrimaryHeaderProps = {
  title: ReactNode
  actions?: ReactNode
  showNotificationBell: boolean
}

export function PrimaryHeader({
  title,
  actions,
  showNotificationBell,
}: PrimaryHeaderProps) {
  const { toggleSidebar } = useSidebar()
  const user = useAppStore((state) => state.user)
  const displayName = user?.fullName ?? "Usuario"
  const avatarUrl = user?.profile?.avatarUrl ?? user?.avatarUrl

  return (
    <div className="flex w-full items-center gap-4 px-4 lg:px-6">
      <Button
        data-sidebar="trigger"
        data-slot="sidebar-trigger"
        variant="ghost"
        size="icon-sm"
        className="cursor-pointer"
        onClick={() => toggleSidebar()}
      >
        <Avatar className="md:hidden">
          {avatarUrl ? <AvatarImage src={avatarUrl} alt={displayName} /> : null}
          <AvatarFallback>
            {displayName.slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <PanelLeftIcon className="hidden md:inline" />
        <span className="sr-only">Toggle Sidebar</span>
      </Button>
      <div className="flex min-w-0 flex-1 flex-col">{title}</div>
      {actions ? (
        <div className="mr-1 flex shrink-0 items-center gap-2">{actions}</div>
      ) : null}
      {showNotificationBell ? <NotificationBell /> : null}
    </div>
  )
}
