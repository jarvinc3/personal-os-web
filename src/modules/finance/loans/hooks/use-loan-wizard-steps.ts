"use client"

import { useEffect, useState } from "react"

export type LoanWizardStep =
  "who" | "institution" | "details" | "calculating" | "review"

export const LOAN_WIZARD_STEPS: LoanWizardStep[] = [
  "who",
  "institution",
  "details",
  "calculating",
  "review",
]

type LoanWizardStepsInput = {
  who: "BANK" | "PERSON"
  whoReady: boolean
  institutionReady: boolean
  detailsReady: boolean
  validate: () => Promise<boolean>
}

export function useLoanWizardSteps({
  who,
  whoReady,
  institutionReady,
  detailsReady,
  validate,
}: LoanWizardStepsInput) {
  const [step, setStep] = useState<LoanWizardStep>("who")

  useEffect(() => {
    if (step !== "calculating") {
      return
    }
    const timer = setTimeout(() => setStep("review"), 700)
    return () => clearTimeout(timer)
  }, [step])

  const continueDisabled =
    (step === "who" && !whoReady) ||
    (step === "institution" && !institutionReady) ||
    (step === "details" && !detailsReady) ||
    step === "calculating"

  function goNext(): void {
    if (step === "who") {
      setStep(who === "PERSON" ? "details" : "institution")
      return
    }
    if (step === "institution") {
      setStep("details")
      return
    }
    if (step === "details") {
      void validate()
      setStep("calculating")
    }
  }

  function goBack(): void {
    if (step === "institution") {
      setStep("who")
      return
    }
    if (step === "details") {
      setStep(who === "PERSON" ? "who" : "institution")
      return
    }
    if (step === "review") {
      setStep("details")
    }
  }

  return {
    step,
    stepIndex: LOAN_WIZARD_STEPS.indexOf(step),
    totalSteps: LOAN_WIZARD_STEPS.length,
    continueDisabled,
    goNext,
    goBack,
  }
}
