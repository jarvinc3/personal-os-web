"use client"

import type { ComponentProps, ReactNode } from "react"
import {
  CheckCircleIcon,
  ChevronDownIcon,
  CircleIcon,
  ClockIcon,
  type LucideIcon,
  WrenchIcon,
  XCircleIcon,
} from "lucide-react"

import { Badge } from "@/src/shared/components/ui/badge"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/src/shared/components/ui/collapsible"
import { cn } from "@/src/shared/lib/utils"

/** Estados de una herramienta, en el orden en que los vive el turno. */
export type ToolStatus = "pending" | "running" | "done" | "error"

const TOOL_STATUS_LABELS: Record<ToolStatus, string> = {
  pending: "En espera",
  running: "En curso",
  done: "Listo",
  error: "No se pudo",
}

const TOOL_STATUS_BADGE_VARIANTS: Record<
  ToolStatus,
  ComponentProps<typeof Badge>["variant"]
> = {
  pending: "outline",
  running: "info",
  done: "success",
  error: "danger",
}

const TOOL_STATUS_ICONS: Record<ToolStatus, ReactNode> = {
  pending: <CircleIcon aria-hidden="true" />,
  running: <ClockIcon aria-hidden="true" />,
  done: <CheckCircleIcon aria-hidden="true" />,
  error: <XCircleIcon aria-hidden="true" />,
}

function Tool({ className, ...props }: ComponentProps<typeof Collapsible>) {
  return (
    <Collapsible
      data-slot="tool"
      className={cn("group/tool flex w-full min-w-0 flex-col", className)}
      {...props}
    />
  )
}

function ToolStatusBadge({
  status,
  className,
}: {
  status: ToolStatus
  className?: string
}) {
  return (
    <Badge
      data-slot="tool-status"
      data-status={status}
      variant={TOOL_STATUS_BADGE_VARIANTS[status]}
      className={cn("gap-1 rounded-full", className)}
    >
      {TOOL_STATUS_ICONS[status]}
      {TOOL_STATUS_LABELS[status]}
    </Badge>
  )
}

function ToolHeader({
  title,
  status = "done",
  icon: Icon = WrenchIcon,
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof CollapsibleTrigger>, "children"> & {
  title: string
  status?: ToolStatus
  icon?: LucideIcon
  children?: ReactNode
}) {
  return (
    <CollapsibleTrigger
      data-slot="tool-header"
      className={cn(
        "flex w-full min-w-0 cursor-pointer items-center gap-2 rounded-lg text-left text-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30",
        className
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="flex size-4 shrink-0 items-center justify-center [&_svg:not([class*='size-'])]:size-4"
      >
        <Icon />
      </span>
      <span className="min-w-0 flex-1 truncate">{title}</span>
      {children}
      <ToolStatusBadge status={status} />
      <ChevronDownIcon
        aria-hidden="true"
        className="size-4 shrink-0 transition-transform group-data-[panel-open]/tool:rotate-180 motion-reduce:transition-none"
      />
    </CollapsibleTrigger>
  )
}

function ToolContent({
  className,
  children,
  ...props
}: ComponentProps<typeof CollapsibleContent>) {
  return (
    <CollapsibleContent
      data-slot="tool-content"
      className="h-(--collapsible-panel-height) min-w-0 overflow-hidden transition-[height] duration-200 data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none"
      {...props}
    >
      <div
        data-slot="tool-content-inner"
        className={cn(
          "mt-2 mb-1 min-w-0 border-l pr-1 pl-4 leading-relaxed wrap-break-word text-muted-foreground",
          className
        )}
      >
        {children}
      </div>
    </CollapsibleContent>
  )
}

export { Tool, ToolHeader, ToolStatusBadge, ToolContent }
