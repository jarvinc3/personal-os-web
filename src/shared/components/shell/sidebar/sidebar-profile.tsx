"use client"

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/src/shared/components/ui/avatar"
import { Badge } from "@/src/shared/components/ui/badge"
import { SidebarHeader } from "@/src/shared/components/ui/sidebar"
import { useAppStore } from "@/src/shared/store/app-store"

export function SidebarProfile() {
  const user = useAppStore((state) => state.user)
  const displayName = user?.fullName ?? "Usuario"
  const avatarUrl = user?.profile?.avatarUrl ?? user?.avatarUrl
  const email = user?.email ?? "usuario@example.com"

  return (
    <SidebarHeader className="flex-row items-center gap-2">
      <Avatar>
        {avatarUrl ? <AvatarImage src={avatarUrl} alt={displayName} /> : null}
        <AvatarFallback>{displayName.slice(0, 2).toUpperCase()}</AvatarFallback>
      </Avatar>
      <div className="grid flex-1 text-left text-sm leading-tight">
        <span className="truncate font-medium">{displayName}</span>
        <span className="truncate text-xs text-muted-foreground">{email}</span>
      </div>
      <Badge
        variant="info"
        className="ml-auto group-data-[collapsible=icon]:hidden"
      >
        Beta
      </Badge>
    </SidebarHeader>
  )
}
