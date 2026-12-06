"use client"

import type { ReactNode } from "react"

import { Dialog, DialogContent } from "@/src/shared/components/ui/dialog"

export function AgentChatDesktopShell({
  children,
  onClose,
}: {
  children: ReactNode
  onClose: () => void
}) {
  return (
    <Dialog
      open
      disablePointerDismissal
      onOpenChange={(open) => {
        if (!open) {
          onClose()
        }
      }}
    >
      <DialogContent
        showCloseButton={false}
        aria-label="Chat con el agente"
        className="agent-chat-panel h-[calc(100dvh-4.5rem)] w-full max-w-[720px] gap-0 overflow-hidden rounded-3xl border-border bg-popover/80 p-0 shadow-2xl backdrop-blur-xl sm:max-w-[720px]"
      >
        {children}
      </DialogContent>
    </Dialog>
  )
}
