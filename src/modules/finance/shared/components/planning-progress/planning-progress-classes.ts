import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"
import type { PlanningProgressVariant } from "@/src/modules/finance/shared/components/planning-progress/planning-progress-tone"

type PlanningProgressClassInput = {
  variant: PlanningProgressVariant
  surfaceColor?: string | null
  selection?: { selected: boolean; dimmed?: boolean }
  selected: boolean
  disabled: boolean
  interactive: boolean
}

export function planningProgressClassName({
  variant,
  surfaceColor,
  selection,
  selected,
  disabled,
  interactive,
}: PlanningProgressClassInput): string {
  return cn(
    "relative flex w-full overflow-hidden text-left",
    variant === "full" && "flex-col gap-3 rounded-2xl p-3",
    variant === "compact" && "items-center gap-2.5 rounded-xl p-2.5",
    variant === "inline" &&
      "inline-flex max-w-full min-w-0 items-center gap-1.5 align-middle",
    variant !== "inline" && surfaceColor ? "text-white" : null,
    variant !== "inline" && !surfaceColor ? "bg-muted/50" : null,
    selection?.selected &&
      variant !== "inline" &&
      "border-2 border-info bg-info/[7%]",
    selection?.dimmed && "opacity-60",
    selected &&
      variant !== "inline" &&
      "ring-2 ring-primary ring-offset-2 ring-offset-background",
    disabled && "pointer-events-none opacity-50",
    interactive &&
      cn(
        PRESSABLE_CLASS,
        variant !== "inline" && "cursor-pointer",
        variant !== "inline" &&
          (surfaceColor ? "hover:brightness-110" : "hover:bg-muted")
      )
  )
}
