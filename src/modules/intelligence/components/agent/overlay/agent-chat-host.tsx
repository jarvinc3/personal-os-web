"use client"

import { useRef, useCallback, useEffect } from "react"

import {
  AGENT_CHAT_ACTION_PARAM,
  AGENT_CHAT_CONTEXT_PARAM,
  AGENT_CHAT_SHEET_KEY,
  AGENT_CHAT_SUGGESTION_PARAM,
} from "@/src/modules/intelligence/constants/agent-chat"
import dynamic from "next/dynamic"

import { AgentChatOverlaySkeleton } from "@/src/modules/intelligence/components/agent/overlay/agent-chat-overlay-skeleton"
import { useAgentChatContexts } from "@/src/modules/intelligence/components/agent/overlay/use-agent-chat-contexts"
import { useAgentChatFocusRestore } from "@/src/modules/intelligence/components/agent/overlay/use-agent-chat-focus-restore"
import { useAgentChatOpen } from "@/src/modules/intelligence/components/agent/overlay/use-agent-chat-open"
import { ViewSuggestionsBar } from "@/src/modules/intelligence/components/suggestions/view-suggestions-bar"
import { useAgentChatLauncher } from "@/src/shared/components/agent-chat/agent-chat-launcher"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import { AnimatePresence } from "framer-motion"

const CLEAR_OVERLAY_PARAMS = [
  AGENT_CHAT_CONTEXT_PARAM,
  AGENT_CHAT_SUGGESTION_PARAM,
  AGENT_CHAT_ACTION_PARAM,
]

// El historial y el chat no viajan en el trozo inicial de cada ruta autenticada.
const AgentChatOverlay = dynamic(
  () =>
    import("@/src/modules/intelligence/components/agent/overlay/agent-chat-overlay").then(
      (module) => module.AgentChatOverlay
    ),
  { ssr: false, loading: () => <AgentChatOverlaySkeleton /> }
)

export function AgentChatHost() {
  const { register, setOpen: setChatOpen } = useAgentChatLauncher()
  const overlay = useSheetParam(AGENT_CHAT_SHEET_KEY, {
    clearParams: CLEAR_OVERLAY_PARAMS,
    pushOver: true,
  })
  const contexts = useAgentChatContexts()
  const lastActiveElementRef = useRef<HTMLElement | null>(null)
  const lastActiveWasTriggerRef = useRef(false)
  const overlayRef = useRef(overlay)
  const currentContextRef = useRef(contexts.currentContext)

  useEffect(() => {
    overlayRef.current = overlay
    currentContextRef.current = contexts.currentContext
  })

  const open = useAgentChatOpen({
    overlayRef,
    currentContextRef,
    lastActiveElementRef,
    lastActiveWasTriggerRef,
  })

  useEffect(() => register(open), [open, register])

  useEffect(() => {
    setChatOpen(overlay.open)
    return () => setChatOpen(false)
  }, [overlay.open, setChatOpen])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (
        !(event.metaKey || event.ctrlKey) ||
        event.key.toLowerCase() !== "k"
      ) {
        return
      }
      event.preventDefault()
      open()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open])

  useAgentChatFocusRestore({
    isOpen: overlay.open,
    lastActiveElementRef,
    lastActiveWasTriggerRef,
  })

  const close = useCallback(() => {
    overlay.setOpen(false)
  }, [overlay])

  const selectConversation = useCallback(
    (conversationId: string) => {
      overlay.setOpen(true, conversationId)
    },
    [overlay]
  )

  const startNewChat = useCallback(() => {
    overlay.setOpen(true, null)
  }, [overlay])

  const consumeSuggestion = useCallback(() => {
    const currentOverlay = overlayRef.current
    currentOverlay.setOpen(true, currentOverlay.sheetId, {
      [AGENT_CHAT_SUGGESTION_PARAM]: null,
    })
  }, [])

  const showSuggestionsBar = !overlay.open && contexts.showSuggestionsBar

  return (
    <>
      <AnimatePresence initial={false}>
        {showSuggestionsBar ? (
          <ViewSuggestionsBar
            key={contexts.suggestionScopeKey}
            scope={contexts.suggestionScope}
            aboveTabBar={contexts.tabBarVisible}
            onSelect={(suggestion) => open({ suggestionId: suggestion.id })}
          />
        ) : null}
      </AnimatePresence>
      {overlay.open ? (
        <AgentChatOverlay
          conversationId={overlay.sheetId}
          initialContext={contexts.initialContext}
          suggestionId={contexts.suggestionId}
          onSuggestionConsumed={consumeSuggestion}
          onSelectConversation={selectConversation}
          onNewChat={startNewChat}
          onClose={close}
        />
      ) : null}
    </>
  )
}
