"use client"

import {
  HistoryIcon,
  MessageSquarePlusIcon,
  PlusIcon,
  SparklesIcon,
  XIcon,
} from "lucide-react"

import { Button } from "@/src/shared/components/ui/button"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { cn } from "@/src/shared/lib/utils"

const HEADER_BUTTON_CLASS =
  "size-9 shrink-0 rounded-full border border-border bg-card/70 text-foreground shadow-sm backdrop-blur-sm hover:bg-muted"

type AgentChatHeaderProps = {
  contextLabel: string
  contextEnabled: boolean
  showContextToggle: boolean
  pending: boolean
  onToggleContext: () => void
  onOpenHistory: () => void
  onNewChat: () => void
  onClose: () => void
}

export function AgentChatHeader({
  contextLabel,
  contextEnabled,
  showContextToggle,
  pending,
  onToggleContext,
  onOpenHistory,
  onNewChat,
  onClose,
}: AgentChatHeaderProps) {
  return (
    <header className="flex h-[52px] shrink-0 items-center gap-2 px-3 pt-[env(safe-area-inset-top)]">
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Historial de conversaciones"
        onClick={onOpenHistory}
        className={HEADER_BUTTON_CLASS}
      >
        <HistoryIcon />
      </Button>

      <div className="flex min-w-0 flex-1 justify-center">
        <div className="inline-flex h-7 max-w-full min-w-0 items-center gap-1.5 rounded-full border border-border bg-card/70 px-3 text-[12.5px] font-semibold shadow-sm backdrop-blur-sm">
          <SparklesIcon
            className="size-3.5 shrink-0 text-success"
            aria-hidden
          />
          <span className="truncate">{contextLabel}</span>
          {showContextToggle ? (
            <button
              type="button"
              onClick={onToggleContext}
              aria-label={
                contextEnabled ? "Quitar contexto" : "Usar el contexto actual"
              }
              title={contextEnabled ? "Quitar contexto" : "Usar contexto"}
              className="-mr-1 flex size-5 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              {contextEnabled ? (
                <XIcon className="size-3" aria-hidden />
              ) : (
                <PlusIcon className="size-3" aria-hidden />
              )}
            </button>
          ) : null}
        </div>
      </div>

      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Nuevo chat"
        disabled={pending}
        onClick={onNewChat}
        className={cn(HEADER_BUTTON_CLASS, pending && "opacity-50")}
      >
        <MessageSquarePlusIcon />
      </Button>
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Cerrar el chat"
        onClick={onClose}
        className={HEADER_BUTTON_CLASS}
      >
        <XIcon />
      </Button>
    </header>
  )
}
