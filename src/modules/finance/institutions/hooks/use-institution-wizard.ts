"use client"

import { useState } from "react"

import type { InstitutionCatalogFilter } from "@/src/modules/finance/institutions/lib/institution-catalog"

export type InstitutionWizardStep = "catalog" | "form" | "next"

type UseInstitutionWizardInput = {
  isEdit: boolean
  startAtForm: boolean
}

export function useInstitutionWizard({
  isEdit,
  startAtForm,
}: UseInstitutionWizardInput) {
  const [step, setStep] = useState<InstitutionWizardStep>(
    isEdit || startAtForm ? "form" : "catalog"
  )
  const [filter, setFilter] = useState<InstitutionCatalogFilter>("bank")
  const [createdId, setCreatedId] = useState<string | null>(null)

  function showForm() {
    setStep("form")
  }

  function completeCreation(institutionId: string) {
    setCreatedId(institutionId)
    setStep("next")
  }

  return { step, filter, setFilter, createdId, showForm, completeCreation }
}
