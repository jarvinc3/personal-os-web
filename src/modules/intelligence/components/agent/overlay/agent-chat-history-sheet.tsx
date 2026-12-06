"use client"

import { AgentChatHistoryContent } from "@/src/modules/intelligence/components/agent/overlay/agent-chat-history-content"
import { useAgentConversations } from "@/src/modules/intelligence/hooks/agent/use-agent-chat"
import type { AgentConversationSummary } from "@/src/modules/intelligence/types/agent-chat.types"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import { PlusIcon, XIcon } from "lucide-react"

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
        <DrawerFooter className={SHEET_FOOTER_CLASS}>
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={() => onOpenChange(false)}
          >
            <XIcon />
            Cerrar
          </Button>
          <Button type="button" className="flex-1" onClick={onNewChat}>
            <PlusIcon />
            Nuevo chat
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
