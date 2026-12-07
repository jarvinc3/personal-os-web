"use client"

import { ArrowLeftIcon } from "lucide-react"

import { Button } from "@/src/shared/components/ui/button"
import { cn } from "@/src/shared/lib/utils"

export function LoanWizardProgress({
  stepIndex,
  totalSteps,
  showBack,
  onBack,
}: {
  stepIndex: number
  totalSteps: number
  showBack: boolean
  onBack: () => void
}) {
  return (
    <div className="flex items-center gap-2">
      {showBack ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Atrás"
          className="size-9 shrink-0 rounded-full"
          onClick={onBack}
        >
          <ArrowLeftIcon className="size-4.5" />
        </Button>
      ) : null}
      <div className="flex flex-1 gap-1">
        {Array.from({ length: totalSteps }, (_, index) => (
          <span
            key={index}
            className={cn(
              "h-1 flex-1 rounded-full",
              index <= stepIndex ? "bg-primary" : "bg-muted"
            )}
          />
        ))}
      </div>
    </div>
  )
}
