"use client"

import type { RefObject } from "react"

import { AgentChatComposer } from "@/src/modules/intelligence/components/agent/chat/agent-chat-composer"
import type { AgentChatSession } from "@/src/modules/intelligence/hooks/agent/use-agent-chat-session"

type AgentChatOverlayComposerProps = {
  session: AgentChatSession
  inputRef: RefObject<HTMLTextAreaElement | null>
  composerInDock: boolean
}

export function AgentChatOverlayComposer({
  session,
  inputRef,
  composerInDock,
}: AgentChatOverlayComposerProps) {
  return (
    <AgentChatComposer
      value={session.draft}
      onChange={session.setDraft}
      onSend={session.handleSend}
      pending={session.pending}
      inputRef={inputRef}
      variant={composerInDock ? "dock" : "panel"}
    />
  )
}
