"use client"

import { AgentChatHistoryContent } from "@/src/modules/intelligence/components/agent/overlay/agent-chat-history-content"
import { useAgentConversations } from "@/src/modules/intelligence/hooks/agent/use-agent-chat"
import type { AgentConversationSummary } from "@/src/modules/intelligence/types/agent-chat.types"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SheetHeaderMenu } from "@/src/shared/components/sheets/sheet-header-menu"
import { Drawer, DrawerContent } from "@/src/shared/components/ui/drawer"
import { PlusIcon } from "lucide-react"

export function AgentChatHistorySheet({
  open,
  onOpenChange,
  activeConversationId,
  onSelect,
  onNewChat,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  activeConversationId: string | null
  onSelect: (conversation: AgentConversationSummary) => void
  onNewChat: () => void
}) {
  const conversations = useAgentConversations(open)
  const locale = useFormatLocale()
  const items = conversations.data?.pages.flatMap((page) => page.items) ?? []

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent layerClassName="z-[100]">
        <SheetHeader
          title="Conversaciones"
          description="Retoma una conversación o empieza otra."
          actions={
            <SheetHeaderMenu
              label="Opciones de conversaciones"
              actions={[
                {
                  id: "new-chat",
                  label: "Nuevo chat",
                  icon: PlusIcon,
                  onSelect: onNewChat,
                },
              ]}
              layerClassName="z-[110]"
            />
          }
          onClose={() => onOpenChange(false)}
        />
        <SheetBody>
          <AgentChatHistoryContent
            conversations={conversations}
            items={items}
            locale={locale}
            activeConversationId={activeConversationId}
            onSelect={onSelect}
          />
        </SheetBody>
      </DrawerContent>
    </Drawer>
  )
}
