"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"

import { GlossaryTermDefinition } from "@/src/modules/help/components/glossary-term-definition"
import { glossaryTermBySlug } from "@/src/modules/help/lib/glossary-highlight"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/src/shared/components/ui/popover"
import { cn } from "@/src/shared/lib/utils"

const HOVER_CLOSE_DELAY_MS = 200

type GlossaryTermPopoverProps = {
  slug: string
  children: ReactNode
  className?: string
}

/**
 * Un término del glosario dentro de una respuesta. El cursor lo abre en
 * escritorio y el toque en móvil; el teclado llega con el botón.
 */
export function GlossaryTermPopover({
  slug,
  children,
  className,
}: GlossaryTermPopoverProps) {
  const term = glossaryTermBySlug(slug)
  const [open, setOpen] = useState(false)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (closeTimer.current) {
        clearTimeout(closeTimer.current)
      }
    }
  }, [])

  if (!term) {
    return <>{children}</>
  }

  const cancelScheduledClose = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current)
      closeTimer.current = null
    }
  }

  const scheduleClose = () => {
    cancelScheduledClose()
    closeTimer.current = setTimeout(() => setOpen(false), HOVER_CLOSE_DELAY_MS)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        data-slot="glossary-term"
        aria-label={`Qué significa ${term.term}`}
        className={cn(
          "inline cursor-pointer rounded-sm font-medium underline decoration-muted-foreground/60 decoration-dotted underline-offset-4 transition-colors hover:decoration-foreground focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none",
          className
        )}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") {
            cancelScheduledClose()
            setOpen(true)
          }
        }}
        onPointerLeave={scheduleClose}
      >
        {children}
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="start"
        className="w-72"
        onPointerEnter={cancelScheduledClose}
        onPointerLeave={scheduleClose}
      >
        <GlossaryTermDefinition
          term={term}
          showTermTitle
          onNavigate={() => setOpen(false)}
        />
      </PopoverContent>
    </Popover>
  )
}
