"use client"

import type { ReactNode, RefObject } from "react"

export function AgentChatMobileShell({
  children,
  panelRef,
  dockOffset,
}: {
  children: ReactNode
  panelRef: RefObject<HTMLDivElement | null>
  dockOffset: number
}) {
  return (
    <>
      <div
        className="agent-chat-backdrop fixed inset-0 z-[70] bg-background/50 backdrop-blur-xl motion-reduce:backdrop-blur-none"
        aria-hidden
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Chat con el agente"
        className="agent-chat-panel fixed inset-x-0 top-0 z-[71] flex flex-col overflow-hidden motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in motion-safe:slide-in-from-bottom-1"
        style={{ bottom: dockOffset }}
      >
        {children}
      </div>
    </>
  )
}
