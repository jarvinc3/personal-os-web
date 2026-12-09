"use client"

import type { RefObject } from "react"

import { AgentChatComposer } from "@/src/modules/intelligence/components/agent/chat/agent-chat-composer"
import { AgentUsageMeter } from "@/src/modules/intelligence/components/agent/overlay/agent-usage-meter"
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
    <div className="flex w-full min-w-0 flex-col gap-1">
      <div className={composerInDock ? "px-0" : "px-4"}>
        <AgentUsageMeter />
      </div>
      <AgentChatComposer
        value={session.draft}
        onChange={session.setDraft}
        onSend={session.handleSend}
        pending={session.pending}
        inputRef={inputRef}
        variant={composerInDock ? "dock" : "panel"}
      />
    </div>
  )
}
