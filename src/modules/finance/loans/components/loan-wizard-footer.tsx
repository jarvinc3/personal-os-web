"use client"

import { InfoIcon, SaveIcon, SparklesIcon } from "lucide-react"

import type { LoanWizardStep } from "@/src/modules/finance/loans/hooks/use-loan-wizard-steps"
import { Button } from "@/src/shared/components/ui/button"
import { Spinner } from "@/src/shared/components/ui/spinner"

type LoanWizardFooterProps = {
  step: LoanWizardStep
  continueDisabled: boolean
  isPending: boolean
  onNext: () => void
  onBack: () => void
  onSubmit: () => void
}

export function LoanWizardFooter({
  step,
  continueDisabled,
  isPending,
  onNext,
  onBack,
  onSubmit,
}: LoanWizardFooterProps) {
  return (
    <div className="sticky bottom-0 -mx-4 mt-auto border-t bg-background px-4 pt-3 pb-4 md:-mx-6 md:px-6">
      {step === "review" ? (
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            className="h-11 flex-1"
            disabled={isPending}
            onClick={onBack}
          >
            <InfoIcon className="size-4 shrink-0" />
            Ajustar
          </Button>
          <Button
            type="button"
            className="h-11 flex-1"
            disabled={isPending}
            onClick={onSubmit}
          >
            {isPending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <SaveIcon className="size-4 shrink-0" />
            )}
            Crear préstamo
          </Button>
        </div>
      ) : (
        <Button
          type="button"
          className="h-11 w-full"
          disabled={continueDisabled}
          onClick={onNext}
        >
          {step === "details" ? (
            <SparklesIcon className="size-4 shrink-0" />
          ) : null}
          {step === "details" ? "Calcular" : "Continuar"}
        </Button>
      )}
    </div>
  )
}
