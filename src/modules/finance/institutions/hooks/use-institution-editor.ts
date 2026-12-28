"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import type { FormEventHandler } from "react"
import { useState } from "react"
import { useForm, useWatch } from "react-hook-form"

import {
  buildInstitutionPreviewCard,
  institutionPreviewLogo,
} from "@/src/modules/finance/institutions/components/institution-preview-card"
import { useInstitutionSave } from "@/src/modules/finance/institutions/hooks/use-institution-save"
import type {
  InstitutionCatalogBrand,
  InstitutionCatalogEntry,
  InstitutionCatalogFilter,
} from "@/src/modules/finance/institutions/lib/institution-catalog"
import {
  DEFAULT_INSTITUTION_COUNTRY,
  DEFAULT_INSTITUTION_TYPE,
  brandFormValues,
  catalogEntryFormValues,
  institutionSchema,
  toInstitutionFormValues,
  type InstitutionFormValues,
} from "@/src/modules/finance/institutions/lib/institution-form"
import type { FinanceInstitutionType } from "@/src/modules/finance/shared/constants/catalog"
import { storedLogoFiles } from "@/src/modules/finance/shared/lib/catalog/entity-logo"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import type { FinanceInstitution } from "@/src/modules/finance/shared/types/entities.types"
import { usePicker } from "@/src/shared/hooks/use-picker"

type UseInstitutionEditorInput = {
  institution: FinanceInstitution | null
  prefill: Partial<InstitutionFormValues>
  onCreated?: (institution: FinanceInstitution) => void
  onDone: () => void
  onInstitutionCreated: (institutionId: string) => void
  /** En una hoja anidada el país no puede pisar el `?picker=` del padre. */
  pickerMode?: "route" | "local"
}

export function useInstitutionEditor({
  institution,
  prefill,
  onCreated,
  onDone,
  onInstitutionCreated,
  pickerMode = "route",
}: UseInstitutionEditorInput) {
  const isEdit = Boolean(institution)
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const { picker, openPicker, closeHandlerFor } = usePicker<"none" | "country">(
    "none",
    { mode: pickerMode }
  )
  const { config, formatLocale } = useFinanceEnabled()
  const { isPending, save } = useInstitutionSave({
    institution,
    logoFile,
    onCreated,
    onDone,
    onInstitutionCreated,
  })

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isDirty },
  } = useForm<InstitutionFormValues>({
    mode: "onTouched",
    resolver: zodResolver(institutionSchema),
    defaultValues: toInstitutionFormValues(institution, prefill),
  })

  const watched = useWatch({ control })
  const name = watched.name ?? ""
  const color = watched.color ?? ""
  const country = watched.country ?? DEFAULT_INSTITUTION_COUNTRY
  const type = watched.type ?? DEFAULT_INSTITUTION_TYPE
  const domain = watched.domain ?? ""
  const isFormValid = institutionSchema.safeParse(watched).success
  const canSubmit =
    !isPending && (isEdit ? isDirty || Boolean(logoFile) : isFormValid)

  const display = {
    currency: config.baseCurrency,
    showCents: config.display.showCents,
    compactNumbers: config.display.compactNumbers,
    locale: formatLocale,
  }
  const previewCard = buildInstitutionPreviewCard({
    institution,
    values: { name, color, country, type, domain },
    display,
  })

  function fillFromCatalog(entry: InstitutionCatalogEntry) {
    reset(catalogEntryFormValues(entry))
  }

  function fillFromBrand(
    brand: InstitutionCatalogBrand,
    entry: InstitutionCatalogEntry | null,
    fallbackType: InstitutionCatalogFilter
  ) {
    reset(brandFormValues(brand, entry, fallbackType))
  }

  function resetToBlank() {
    reset(toInstitutionFormValues(null))
  }

  function selectType(nextType: FinanceInstitutionType) {
    setValue("type", nextType, { shouldValidate: true })
  }

  function selectCountry(nextCountry: string) {
    setValue("country", nextCountry, { shouldValidate: true })
  }

  const onSubmit: FormEventHandler<HTMLFormElement> = (event) => {
    void handleSubmit(save)(event)
  }

  return {
    form: { control, errors, onSelectType: selectType },
    identity: { name, country, type },
    logo: {
      storedLogo: storedLogoFiles({
        logoUrl: institutionPreviewLogo(institution, domain),
        name: institution?.name ?? "",
      }),
      onChange: setLogoFile,
    },
    isCountryPickerOpen: picker === "country",
    openCountryPicker: () => openPicker("country"),
    onCountryPickerOpenChange: closeHandlerFor("country"),
    selectCountry,
    previewCard,
    isPending,
    canSubmit,
    isDirty,
    onSubmit,
    fillFromCatalog,
    fillFromBrand,
    resetToBlank,
  }
}
