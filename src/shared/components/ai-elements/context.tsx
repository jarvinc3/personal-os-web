"use client"

import {
  createContext,
  useContext,
  useMemo,
  type ComponentProps,
  type ReactNode,
} from "react"

import { DonutChart } from "@/src/shared/components/charts/donut-chart/donut-chart"
import { ProgressChart } from "@/src/shared/components/charts/progress-chart/progress-chart"
import { Button } from "@/src/shared/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/src/shared/components/ui/popover"
import { cn } from "@/src/shared/lib/utils"

import {
  clampShare,
  contextStatusForShare,
  formatSharePercent,
  type ContextStatus,
} from "./context-share"

type ContextUsage = {
  share: number
  label: string
  status: ContextStatus
}

const CONTEXT_BAR_COLOR: Record<ContextStatus, string> = {
  normal: "var(--primary)",
  warning: "var(--warning)",
  exhausted: "var(--destructive)",
}

const ContextUsageContext = createContext<ContextUsage | null>(null)

function useContextUsage(): ContextUsage {
  const usage = useContext(ContextUsageContext)
  if (!usage) {
    throw new Error("Los componentes de Context van dentro de Context")
  }
  return usage
}

/**
 * Medidor de un cupo como porcentaje. Nunca pinta el monto crudo: la pantalla
 * habla de partes usadas, no de dólares, tokens ni mensajes.
 */
function Context({
  used,
  max,
  label,
  status,
  children,
  ...props
}: Omit<ComponentProps<typeof Popover>, "children"> & {
  used: number
  max: number
  label: string
  /** Estado que entrega el back; si falta, se deduce de la parte usada. */
  status?: ContextStatus
  children: ReactNode
}) {
  const usage = useMemo(() => {
    const share = clampShare(used, max)
    return { label, share, status: status ?? contextStatusForShare(share) }
  }, [label, max, status, used])

  return (
    <ContextUsageContext.Provider value={usage}>
      <Popover {...props}>{children}</Popover>
    </ContextUsageContext.Provider>
  )
}

function ContextIcon({ className }: { className?: string }) {
  const { share } = useContextUsage()

  return (
    <DonutChart
      items={[{ label: "Contexto", value: share * 100, color: "currentColor" }]}
      max={100}
      size={20}
      thickness={2.5}
      inline
      interactive={false}
      animate={false}
      showLegend={false}
      trackColor="color-mix(in srgb, var(--muted-foreground) 25%, transparent)"
      className={className}
    />
  )
}

function ContextTrigger({
  className,
  children,
  ...props
}: ComponentProps<typeof PopoverTrigger>) {
  const { share, label, status } = useContextUsage()
  const percent = formatSharePercent(share)

  return (
    <PopoverTrigger
      data-slot="context-trigger"
      data-status={status}
      aria-label={children ? undefined : `${label}: ${percent}`}
      render={
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            "gap-1.5 data-[status=exhausted]:text-destructive data-[status=warning]:text-warning",
            className
          )}
        />
      }
      {...props}
    >
      {children ?? (
        <>
          <ContextIcon />
          <span className="tabular-nums">{percent}</span>
        </>
      )}
    </PopoverTrigger>
  )
}

function ContextContent({
  className,
  children,
  ...props
}: ComponentProps<typeof PopoverContent>) {
  return (
    <PopoverContent
      data-slot="context-content"
      className={cn("w-64 gap-3", className)}
      {...props}
    >
      {children ?? <ContextContentHeader />}
    </PopoverContent>
  )
}

function ContextContentHeader({ className, ...props }: ComponentProps<"div">) {
  const { share, label, status } = useContextUsage()
  const percent = share * 100
  const barColor = CONTEXT_BAR_COLOR[status]

  return (
    <div
      data-slot="context-content-header"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    >
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="min-w-0 text-muted-foreground">{label}</span>
        <span
          data-slot="context-percent"
          data-status={status}
          className="shrink-0 font-medium tabular-nums data-[status=exhausted]:text-destructive data-[status=warning]:text-warning"
        >
          {formatSharePercent(share)}
        </span>
      </div>
      <ProgressChart
        items={[{ label, value: percent, color: barColor }]}
        max={100}
        showRows={false}
        totalBarHeight={8}
        trackColor="var(--muted)"
        interactive={false}
        animate={false}
        ariaLabel={label}
      />
    </div>
  )
}

export {
  Context,
  ContextIcon,
  ContextTrigger,
  ContextContent,
  ContextContentHeader,
}
