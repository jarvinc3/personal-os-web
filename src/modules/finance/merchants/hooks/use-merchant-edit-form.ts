"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useMemo, useState } from "react"
import { useForm, useWatch } from "react-hook-form"

import { brandPreviewUrl } from "@/src/modules/finance/shared/components/brand-logo"
import { useCategories } from "@/src/modules/finance/shared/hooks/accounts/use-categories"
import { useDiscardChanges } from "@/src/modules/finance/shared/hooks/forms/use-discard-changes"
import type {
  FinanceCategoryType,
  FinanceMerchant,
  FinanceMerchantKind,
} from "@/src/modules/finance/shared/types/entities.types"
import { hasSuggestedCategory } from "@/src/modules/finance/merchants/lib/merchant-duplicates"
import {
  categoryTypeFrom,
  defaultCategoryTypeForMerchantKind,
  formValuesFrom,
  merchantSchema,
  type MerchantFormValues,
} from "@/src/modules/finance/merchants/lib/merchant-form"
import { usePicker } from "@/src/shared/hooks/use-picker"

function useCategoryPickerMode(categoryPicker: "route" | "local") {
  const urlPicker = usePicker<"none" | "category">("none")
  const [localPicker, setLocalPicker] = useState<"none" | "category">("none")
  const picker = categoryPicker === "local" ? localPicker : urlPicker.picker

  function openPicker(next: "category") {
    if (categoryPicker === "local") {
      setLocalPicker(next)
      return
    }
    urlPicker.openPicker(next)
  }

  function closeHandlerFor(current: "category") {
    if (categoryPicker === "local") {
      return (next: boolean) => {
        if (!next) {
          setLocalPicker("none")
        }
      }
    }
    return urlPicker.closeHandlerFor(current)
  }

  function resetLocalPicker() {
    setLocalPicker("none")
  }

  return { picker, openPicker, closeHandlerFor, resetLocalPicker }
}

export function useMerchantEditForm({
  open,
  onOpenChange,
  merchant,
  kind = "MERCHANT",
  categoryPicker = "route",
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  merchant: FinanceMerchant | null
  kind?: FinanceMerchantKind
  /** Un formulario anidado en otro picker no puede pisar su `?picker=`. */
  categoryPicker?: "route" | "local"
}) {
  const categoriesQuery = useCategories(open)
  const categories = useMemo(
    () => categoriesQuery.data ?? [],
    [categoriesQuery.data]
  )
  const [pickedType, setPickedType] = useState<FinanceCategoryType | null>(null)
  const [aliasDraft, setAliasDraft] = useState("")
  const [conflictMerchantId, setConflictMerchantId] = useState<string | null>(
    null
  )
  const categoryPickerState = useCategoryPickerMode(categoryPicker)
  const { picker, openPicker, closeHandlerFor } = categoryPickerState
  const categoryTypeDefault = defaultCategoryTypeForMerchantKind(kind)
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isDirty },
  } = useForm<MerchantFormValues>({
    resolver: zodResolver(merchantSchema),
    defaultValues: formValuesFrom(merchant),
  })

  function handleOpenChange(next: boolean) {
    if (!next) {
      setConflictMerchantId(null)
      setAliasDraft("")
      setPickedType(null)
      categoryPickerState.resetLocalPicker()
    }
    onOpenChange(next)
  }

  const { requestOpenChange, discardChangesDialog } = useDiscardChanges({
    isDirty,
    onOpenChange: handleOpenChange,
  })

  // The form is the only source of the draft: opening it reloads the merchant.
  useEffect(() => {
    if (!open) {
      return
    }
    reset(formValuesFrom(merchant))
  }, [open, merchant, reset])

  const values = useWatch({ control })
  const aliases = values.aliases ?? []
  const selectedCategory =
    categories.find((category) => category.id === values.categoryId) ?? null
  const previewDomain =
    values.domain === undefined ? (merchant?.domain ?? null) : values.domain
  const previewLogo = values.removeLogo
    ? null
    : previewDomain
      ? brandPreviewUrl(previewDomain)
      : merchant?.logoUrl

  return {
    categories,
    control,
    errors,
    handleSubmit,
    setValue,
    isDirty,
    requestOpenChange,
    discardChangesDialog,
    picker,
    openPicker,
    closeHandlerFor,
    name: values.name ?? "",
    aliases,
    aliasDraft,
    setAliasDraft,
    selectedCategory,
    categoryType: categoryTypeFrom(
      pickedType,
      selectedCategory?.type,
      categoryTypeDefault
    ),
    setPickedType,
    suggested: merchant ? hasSuggestedCategory(merchant) : false,
    previewDomain,
    previewLogo,
    conflictMerchantId,
    setConflictMerchantId,
  }
}
