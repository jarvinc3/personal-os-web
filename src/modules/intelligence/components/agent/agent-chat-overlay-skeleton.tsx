"use client"

import { Skeleton } from "@/src/shared/components/ui/skeleton"
import { useAgentChatLauncher } from "@/src/shared/components/agent-chat/agent-chat-launcher"
import { useTabBarVisible } from "@/src/shared/context/tab-bar-context"
import { useIsMobile } from "@/src/shared/hooks/use-mobile"

const DOCK_FALLBACK_HEIGHT = 76

/**
 * Se pinta mientras llega el trozo del chat. Copia la estructura del overlay
 * (cabecera, mensajes y composer) para que el cambio no salte al montar.
 */
export function AgentChatOverlaySkeleton() {
  const isMobile = useIsMobile()
  const tabBarVisible = useTabBarVisible()
  const { dockHeight } = useAgentChatLauncher()
  const dockOffset =
    isMobile && tabBarVisible ? dockHeight || DOCK_FALLBACK_HEIGHT : 0

  return (
    <>
      {isMobile ? (
        <div
          className="agent-chat-backdrop fixed inset-0 z-[70] bg-background/50 backdrop-blur-xl motion-reduce:backdrop-blur-none"
          aria-hidden
        />
      ) : (
        <div
          className="agent-chat-backdrop fixed inset-0 z-50 bg-black/30 backdrop-blur-sm"
          aria-hidden
        />
      )}
      <div
        role="dialog"
        aria-modal="true"
        aria-busy="true"
        aria-label="Chat con el agente"
        data-slot="agent-chat-skeleton"
        className={
          isMobile
            ? "agent-chat-panel fixed inset-x-0 top-0 z-[71] flex flex-col overflow-hidden"
            : "agent-chat-panel fixed top-9 bottom-9 left-1/2 z-50 flex w-[720px] max-w-[calc(100%-3rem)] -translate-x-1/2 flex-col overflow-hidden rounded-3xl border border-border bg-popover/80 shadow-2xl backdrop-blur-xl"
        }
        style={isMobile ? { bottom: dockOffset } : undefined}
      >
        <p role="status" className="sr-only">
          Cargando el chat.
        </p>
        <div
          className="flex h-[52px] shrink-0 items-center gap-2 px-3"
          aria-hidden
        >
          <Skeleton className="size-9 shrink-0 rounded-full" />
          <div className="flex min-w-0 flex-1 justify-center">
            <Skeleton className="h-7 w-40 max-w-[55vw] rounded-full" />
          </div>
          <Skeleton className="size-9 shrink-0 rounded-full" />
          <Skeleton className="size-9 shrink-0 rounded-full" />
        </div>
        {!isMobile ? (
          <div className="flex justify-center pb-3.5" aria-hidden>
            <Skeleton className="h-3 w-44 rounded-full" />
          </div>
        ) : null}
        <div className="flex min-h-0 flex-1 flex-col px-4 py-3" aria-hidden>
          <div className="mt-auto flex w-full flex-col gap-3">
            <Skeleton className="ml-auto h-10 w-2/3 rounded-3xl" />
            <div className="flex gap-2">
              <Skeleton className="size-8 shrink-0 rounded-full" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-20 w-4/5 rounded-3xl" />
                <Skeleton className="h-36 w-full rounded-2xl" />
              </div>
            </div>
          </div>
        </div>
        <div className="shrink-0 px-3 pb-2" aria-hidden>
          <div className="flex gap-2">
            <Skeleton className="h-8 w-28 rounded-full" />
            <Skeleton className="h-8 w-24 rounded-full" />
          </div>
        </div>
        <div className="flex items-end gap-2 px-4 pb-4" aria-hidden>
          <Skeleton className="h-[52px] flex-1 rounded-[26px]" />
          <Skeleton className="size-[52px] shrink-0 rounded-full" />
        </div>
      </div>
    </>
  )
}
