"use client"

import { ChevronDownIcon } from "lucide-react"
import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react"

import {
  PULL_CLOSE_DISTANCE,
  pullHintText,
  shouldCloseOnPullRelease,
  shouldOfferPullToClose,
} from "@/src/modules/intelligence/lib/agent/agent-chat-pull"
import { useMessageScrollerScrollable } from "@/src/shared/components/ai-elements/message-scroller"
import { cn } from "@/src/shared/lib/utils"

type AgentChatReleaseToCloseProps = {
  onClose: () => void
}

/**
 * Zona de tirón al pie de la lista. Solo existe cuando la conversación se
 * desplaza y está al final; el scroll normal nunca cierra el chat.
 */
export function AgentChatReleaseToClose({
  onClose,
}: AgentChatReleaseToCloseProps) {
  const scrollable = useMessageScrollerScrollable()
  const startYRef = useRef<number | null>(null)
  const distanceRef = useRef(0)
  const [distance, setDistance] = useState(0)
  const canPull = shouldOfferPullToClose(scrollable)
  const armed = distance >= PULL_CLOSE_DISTANCE

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!canPull) {
      return
    }
    startYRef.current = event.clientY
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = startYRef.current
    if (start === null) {
      return
    }
    const delta = event.clientY - start
    if (delta <= 0) {
      distanceRef.current = 0
      setDistance(0)
      return
    }
    event.preventDefault()
    const next = Math.min(delta, 120)
    distanceRef.current = next
    setDistance(next)
  }

  const finish = () => {
    if (startYRef.current === null) {
      return
    }
    const shouldClose = shouldCloseOnPullRelease(distanceRef.current)
    startYRef.current = null
    distanceRef.current = 0
    setDistance(0)
    if (shouldClose) {
      onClose()
    }
  }

  const handlePointerCancel = () => {
    startYRef.current = null
    distanceRef.current = 0
    setDistance(0)
  }

  if (!canPull) {
    return null
  }

  const hint = pullHintText(distance)

  return (
    <div
      data-base-ui-swipe-ignore=""
      role="button"
      tabIndex={0}
      aria-label="Tirar hacia abajo para cerrar el chat"
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault()
          onClose()
        }
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finish}
      onPointerCancel={handlePointerCancel}
      className={cn(
        "flex touch-none flex-col items-center justify-center gap-0.5 py-1 text-[13px] font-semibold text-muted-foreground select-none",
        distance > 0 ? "cursor-grabbing" : "cursor-grab"
      )}
      style={{ transform: `translateY(${Math.min(distance / 4, 12)}px)` }}
    >
      <ChevronDownIcon
        className={cn(
          "size-4 transition-transform duration-150",
          armed && "rotate-180 text-foreground"
        )}
        aria-hidden
      />
      {hint ? <span aria-live="polite">{hint}</span> : null}
    </div>
  )
}
