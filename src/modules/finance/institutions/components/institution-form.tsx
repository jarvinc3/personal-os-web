"use client"

import { SaveIcon } from "lucide-react"

import { InstitutionCatalogPicker } from "@/src/modules/finance/institutions/components/institution-catalog-picker"
import { InstitutionFormSections } from "@/src/modules/finance/institutions/components/institution-form-sections"
import {
  InstitutionProductStep,
  type InstitutionProductChoice,
} from "@/src/modules/finance/institutions/components/institution-product-step"
import { useInstitutionEditor } from "@/src/modules/finance/institutions/hooks/use-institution-editor"
import { useInstitutionWizard } from "@/src/modules/finance/institutions/hooks/use-institution-wizard"
import type { InstitutionFormValues } from "@/src/modules/finance/institutions/lib/institution-form"
import { InstitutionWalletCard } from "@/src/modules/finance/products"
import { CountryPickerSheet } from "@/src/modules/finance/shared/components/pickers/country-picker-sheet"
import type { FinanceInstitution } from "@/src/modules/finance/shared/types/entities.types"
import { FormShell } from "@/src/shared/components/forms/form-shell"

const NO_PREFILL: Partial<InstitutionFormValues> = {}

type InstitutionFormProps = {
  institution?: FinanceInstitution | null
  /** Valores del correo para el alta desde una propuesta. */
  prefill?: Partial<InstitutionFormValues>
  /** Abre el formulario sin el catálogo (paso a paso de propuestas). */
  startAtForm?: boolean
  /** Alta desde una propuesta: entrega la institución creada. */
  onCreated?: (institution: FinanceInstitution) => void
  onDone: () => void
  onAddProduct?: (
    choice: InstitutionProductChoice,
    institutionId: string
  ) => void
}

export function InstitutionForm({
  institution = null,
  prefill = NO_PREFILL,
  startAtForm = false,
  onCreated,
  onDone,
  onAddProduct,
}: InstitutionFormProps) {
  const wizard = useInstitutionWizard({
    isEdit: Boolean(institution),
    startAtForm,
  })
  const editor = useInstitutionEditor({
    institution,
    prefill,
    onCreated,
    onDone,
    onInstitutionCreated: wizard.completeCreation,
  })

  if (wizard.step === "catalog") {
    return (
      <InstitutionCatalogPicker
        filter={wizard.filter}
        onFilterChange={wizard.setFilter}
        onSelectEntry={(entry) => {
          editor.fillFromCatalog(entry)
          wizard.showForm()
        }}
        onStartBlank={() => {
          editor.resetToBlank()
          wizard.showForm()
        }}
      />
    )
  }

  if (wizard.step === "next" && wizard.createdId) {
    return (
      <InstitutionProductStep
        institutionId={wizard.createdId}
        name={editor.identity.name}
        card={editor.previewCard}
        onAddProduct={onAddProduct}
        onSkip={onDone}
      />
    )
  }

  return (
    <>
      <FormShell
        onSubmit={editor.onSubmit}
        submitLabel={institution ? "Guardar" : "Crear institución"}
        submitIcon={SaveIcon}
        isSubmitting={editor.isPending}
        submitDisabled={!editor.canSubmit}
      >
        <InstitutionWalletCard
          card={editor.previewCard}
          variant="compact"
          detail="balance"
        />
        <InstitutionFormSections
          form={editor.form}
          identity={editor.identity}
          logo={editor.logo}
          onOpenCountry={editor.openCountryPicker}
        />
      </FormShell>

      <CountryPickerSheet
        open={editor.isCountryPickerOpen}
        onOpenChange={editor.onCountryPickerOpenChange}
        value={editor.identity.country}
        onSelect={editor.selectCountry}
      />
    </>
  )
}
