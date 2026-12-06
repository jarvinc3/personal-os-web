"use client"

import type { RefObject } from "react"

/** Hueco del tab bar donde el overlay del agente monta su composer. */
export function TabBarComposerSlot({
  slotRef,
}: {
  slotRef: RefObject<HTMLDivElement | null>
}) {
  return (
    <div
      ref={slotRef}
      data-agent-chat-composer-slot=""
      className="min-h-[52px] w-full min-w-0"
    />
  )
}
