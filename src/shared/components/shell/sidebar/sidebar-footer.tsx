"use client"

import { useAuth } from "@/src/modules/auth"
import { useAgentChatLauncher } from "@/src/shared/components/agent-chat/agent-chat-launcher"
import {
  SidebarFooter,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/src/shared/components/ui/sidebar"
import { Separator } from "@/src/shared/components/ui/separator"
import { LogOutIcon, SparklesIcon } from "lucide-react"

import { useCloseSidebarOnNavigate } from "./use-close-sidebar-on-navigate"

export function SidebarFooterActions() {
  const { logoutMutation } = useAuth()
  const agentChat = useAgentChatLauncher()
  const closeSidebarOnNavigate = useCloseSidebarOnNavigate()

  return (
    <SidebarFooter>
      <SidebarMenu className="flex flex-col gap-2">
        {agentChat.available ? (
          <SidebarMenuItem>
            <SidebarMenuButton
              data-agent-chat-opener=""
              className="h-9 cursor-pointer"
              onClick={() => {
                closeSidebarOnNavigate()
                agentChat.launch()
              }}
            >
              <SparklesIcon size={16} className="text-primary" />
              <span>Agente IA</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ) : null}

        <Separator />

        <SidebarMenuItem>
          <SidebarMenuButton
            onClick={() => {
              closeSidebarOnNavigate()
              logoutMutation.mutate()
            }}
            size="default"
            className="hover:text-destructive-foreground h-9 cursor-pointer bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40 [&_svg]:text-destructive"
          >
            <LogOutIcon className="text-destructive" size={16} />
            Cerrar sesión
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarFooter>
  )
}
