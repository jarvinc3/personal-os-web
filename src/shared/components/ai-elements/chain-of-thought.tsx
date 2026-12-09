"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  BrainIcon,
  ChevronDownIcon,
  CircleDotIcon,
  type LucideIcon,
} from "lucide-react"

import { Badge } from "@/src/shared/components/ui/badge"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/src/shared/components/ui/collapsible"
import { cn } from "@/src/shared/lib/utils"

/** Estado de un paso: hecho, en curso o por venir. */
export type ChainOfThoughtStepStatus = "complete" | "active" | "pending"

const STEP_STATUS_CLASS_NAMES: Record<ChainOfThoughtStepStatus, string> = {
  complete: "text-muted-foreground",
  active: "text-foreground",
  pending: "text-muted-foreground/50",
}

/**
 * El razonamiento del agente, plegado por defecto. El encabezado abre y cierra
 * el contenido: los dos son parte del mismo `Collapsible`, así que no hace
 * falta pasar el estado a mano.
 */
function ChainOfThought({
  className,
  ...props
}: Omit<ComponentProps<typeof Collapsible>, "className"> & {
  className?: string
}) {
  return (
    <Collapsible
      data-slot="chain-of-thought"
      className={cn("flex w-full min-w-0 flex-col", className)}
      {...props}
    />
  )
}

function ChainOfThoughtHeader({
  className,
  children,
  ...props
}: ComponentProps<typeof CollapsibleTrigger>) {
  return (
    <CollapsibleTrigger
      data-slot="chain-of-thought-header"
      className={cn(
        "group/chain-of-thought-header flex w-fit max-w-full min-w-0 cursor-pointer items-center gap-2 rounded-lg text-left text-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30",
        className
      )}
      {...props}
    >
      <BrainIcon aria-hidden="true" className="size-4 shrink-0" />
      <span className="min-w-0 flex-1">{children ?? "Cómo lo pensé"}</span>
      <ChevronDownIcon
        aria-hidden="true"
        className="size-4 shrink-0 transition-transform group-data-[panel-open]/chain-of-thought-header:rotate-180 motion-reduce:transition-none"
      />
    </CollapsibleTrigger>
  )
}

function ChainOfThoughtContent({
  className,
  children,
  ...props
}: ComponentProps<typeof CollapsibleContent>) {
  return (
    <CollapsibleContent
      data-slot="chain-of-thought-content"
      className="h-(--collapsible-panel-height) min-w-0 overflow-hidden transition-[height] duration-200 data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none"
      {...props}
    >
      <div
        data-slot="chain-of-thought-content-inner"
        className={cn("mt-2 flex min-w-0 flex-col gap-3", className)}
      >
        {children}
      </div>
    </CollapsibleContent>
  )
}

function ChainOfThoughtStep({
  icon: Icon = CircleDotIcon,
  label,
  description,
  status = "complete",
  className,
  children,
  ...props
}: Omit<ComponentProps<"div">, "children"> & {
  icon?: LucideIcon
  label: ReactNode
  description?: ReactNode
  status?: ChainOfThoughtStepStatus
  children?: ReactNode
}) {
  return (
    <div
      data-slot="chain-of-thought-step"
      data-status={status}
      className={cn(
        "flex min-w-0 gap-2 text-sm",
        STEP_STATUS_CLASS_NAMES[status],
        className
      )}
      {...props}
    >
      <span className="relative mt-0.5 flex shrink-0 flex-col items-center self-stretch">
        <Icon aria-hidden="true" className="size-4 shrink-0" />
        <span className="mt-1 w-px flex-1 bg-border" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1 pb-1">
        <div className="min-w-0 wrap-break-word">{label}</div>
        {description ? (
          <div className="text-xs text-muted-foreground">{description}</div>
        ) : null}
        {children}
      </div>
    </div>
  )
}

function ChainOfThoughtSearchResults({
  className,
  ...props
}: ComponentProps<"div">) {
  return (
    <div
      data-slot="chain-of-thought-search-results"
      className={cn("flex flex-wrap items-center gap-2", className)}
      {...props}
    />
  )
}

function ChainOfThoughtSearchResult({
  className,
  children,
  ...props
}: ComponentProps<typeof Badge>) {
  return (
    <Badge
      data-slot="chain-of-thought-search-result"
      variant="secondary"
      className={cn("gap-1 px-2 py-0.5 font-normal", className)}
      {...props}
    >
      {children}
    </Badge>
  )
}

export {
  ChainOfThought,
  ChainOfThoughtHeader,
  ChainOfThoughtContent,
  ChainOfThoughtStep,
  ChainOfThoughtSearchResults,
  ChainOfThoughtSearchResult,
}
