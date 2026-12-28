"use client"

import { SaveIcon, XIcon } from "lucide-react"
import { useEffect } from "react"

import { InstitutionCatalogPicker } from "@/src/modules/finance/institutions/components/institution-catalog-picker"
import { InstitutionFormSections } from "@/src/modules/finance/institutions/components/institution-form-sections"
import {
  InstitutionProductStep,
  type InstitutionProductChoice,
} from "@/src/modules/finance/institutions/components/institution-product-step"
import { useInstitutionEditor } from "@/src/modules/finance/institutions/hooks/use-institution-editor"
import { useInstitutionWizard } from "@/src/modules/finance/institutions/hooks/use-institution-wizard"
import {
  findCatalogEntryByBrand,
  type InstitutionCatalogBrand,
} from "@/src/modules/finance/institutions/lib/institution-catalog"
import type { InstitutionFormValues } from "@/src/modules/finance/institutions/lib/institution-form"
import { InstitutionWalletCard } from "@/src/modules/finance/products"
import { CountryPickerSheet } from "@/src/modules/finance/shared/components/pickers/country-picker-sheet"
import { useInstitutionCatalog } from "@/src/modules/finance/shared/hooks/accounts/use-institutions"
import { financeLoadErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type { FinanceInstitution } from "@/src/modules/finance/shared/types/entities.types"
import { FormShell } from "@/src/shared/components/forms/form-shell"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { Button } from "@/src/shared/components/ui/button"
import { DrawerFooter } from "@/src/shared/components/ui/drawer"
import { Spinner } from "@/src/shared/components/ui/spinner"

const NO_PREFILL: Partial<InstitutionFormValues> = {}

type InstitutionFormProps = {
  institution?: FinanceInstitution | null
  /** Valores del correo para el alta desde una propuesta. */
  prefill?: Partial<InstitutionFormValues>
  /** Abre el formulario sin el catálogo (paso a paso de propuestas). */
  startAtForm?: boolean
  /** La página usa `FormShell`; la hoja anidada usa el pie de la hoja. */
  surface?: "page" | "sheet"
  onCancel?: () => void
  onDirtyChange?: (isDirty: boolean) => void
  /** Alta desde una propuesta o desde una hoja: entrega la institución creada. */
  onCreated?: (institution: FinanceInstitution) => void
  onDone: () => void
  onAddProduct?: (
    choice: InstitutionProductChoice,
    institutionId: string
  ) => void
}

type InstitutionFormEditor = ReturnType<typeof useInstitutionEditor>
type InstitutionFormWizard = ReturnType<typeof useInstitutionWizard>

function InstitutionCountryPicker({
  editor,
}: {
  editor: InstitutionFormEditor
}) {
  return (
    <CountryPickerSheet
      open={editor.isCountryPickerOpen}
      onOpenChange={editor.onCountryPickerOpenChange}
      value={editor.identity.country}
      onSelect={editor.selectCountry}
    />
  )
}

function InstitutionFormFields({ editor }: { editor: InstitutionFormEditor }) {
  return (
    <>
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
    </>
  )
}

function InstitutionCatalogStep({
  editor,
  wizard,
}: {
  editor: InstitutionFormEditor
  wizard: InstitutionFormWizard
}) {
  const catalog = useInstitutionCatalog(true)

  function selectBrand(brand: InstitutionCatalogBrand) {
    const entry = findCatalogEntryByBrand(catalog.data ?? [], brand)
    editor.fillFromBrand(brand, entry, wizard.filter)
    wizard.showForm()
  }

  return (
    <InstitutionCatalogPicker
      entries={catalog.data ?? []}
      filter={wizard.filter}
      onFilterChange={wizard.setFilter}
      onSelectEntry={(entry) => {
        editor.fillFromCatalog(entry)
        wizard.showForm()
      }}
      onSelectBrand={selectBrand}
      onStartBlank={() => {
        editor.resetToBlank()
        wizard.showForm()
      }}
      pending={catalog.isPending}
      errorMessage={
        catalog.error ? financeLoadErrorMessage(catalog.error) : null
      }
      onRetry={() => void catalog.refetch()}
    />
  )
}

function InstitutionSheetForm({
  editor,
  onCancel,
}: {
  editor: InstitutionFormEditor
  onCancel?: () => void
}) {
  return (
    <>
      <form className="flex min-h-0 flex-1 flex-col" onSubmit={editor.onSubmit}>
        <SheetBody>
          <InstitutionFormFields editor={editor} />
        </SheetBody>
        <DrawerFooter className={SHEET_FOOTER_CLASS}>
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={() => onCancel?.()}
          >
            <XIcon className="size-4 shrink-0" aria-hidden="true" />
            Cancelar
          </Button>
          <Button type="submit" className="flex-1" disabled={!editor.canSubmit}>
            {editor.isPending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <SaveIcon className="size-4 shrink-0" />
            )}
            {editor.isPending ? "Guardando…" : "Guardar"}
          </Button>
        </DrawerFooter>
      </form>
      <InstitutionCountryPicker editor={editor} />
    </>
  )
}

export function InstitutionForm({
  institution = null,
  prefill = NO_PREFILL,
  startAtForm = false,
  surface = "page",
  onCancel,
  onDirtyChange,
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
    pickerMode: surface === "sheet" ? "local" : "route",
  })

  useEffect(() => {
    onDirtyChange?.(editor.isDirty)
  }, [editor.isDirty, onDirtyChange])

  if (wizard.step === "catalog") {
    const step = <InstitutionCatalogStep editor={editor} wizard={wizard} />
    return surface === "sheet" ? <SheetBody>{step}</SheetBody> : step
  }

  if (wizard.step === "next" && wizard.createdId) {
    const step = (
      <InstitutionProductStep
        institutionId={wizard.createdId}
        name={editor.identity.name}
        card={editor.previewCard}
        institutionType={editor.identity.type}
        onAddProduct={onAddProduct}
        onSkip={onDone}
      />
    )
    return surface === "sheet" ? <SheetBody>{step}</SheetBody> : step
  }

  if (surface === "sheet") {
    return <InstitutionSheetForm editor={editor} onCancel={onCancel} />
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
        <InstitutionFormFields editor={editor} />
      </FormShell>
      <InstitutionCountryPicker editor={editor} />
    </>
  )
}
