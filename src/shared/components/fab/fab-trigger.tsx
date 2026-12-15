import { ProgressRing } from "@/src/shared/components/data-display/progress-ring"
import type { HoldProgressHandlers } from "@/src/shared/hooks/use-hold-progress"
import { motion } from "framer-motion"
import { Plus } from "lucide-react"

type FabTriggerProps = {
  label: string
  isOpen: boolean
  progress: number
  handlers: HoldProgressHandlers
  onToggle: () => void
}

export function FabTrigger({
  label,
  isOpen,
  progress,
  handlers,
  onToggle,
}: FabTriggerProps) {
  return (
    <motion.button
      type="button"
      onClick={onToggle}
      {...handlers}
      aria-label={isOpen ? "Cerrar acciones" : label}
      aria-expanded={isOpen}
      className="relative flex h-12 w-12 touch-none items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xl select-none cursor-pointer"
      animate={{ rotate: isOpen ? 45 : 0 }}
      transition={{ ease: "easeInOut" }}
    >
      {progress > 0 ? (
        <ProgressRing
          value={progress}
          size={48}
          thickness={2}
          arcClassName="stroke-primary-foreground"
          trackClassName="stroke-transparent"
          className="pointer-events-none absolute inset-0"
        />
      ) : null}
      <Plus className="h-5 w-5" aria-hidden />
    </motion.button>
  )
}
