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
} from "@/src/modules/finance/shared/types/entities.types"
import { hasSuggestedCategory } from "@/src/modules/finance/merchants/lib/merchant-duplicates"
import {
  categoryTypeFrom,
  formValuesFrom,
  merchantSchema,
  type MerchantFormValues,
} from "@/src/modules/finance/merchants/lib/merchant-form"
import { usePicker } from "@/src/shared/hooks/use-picker"

export function useMerchantEditForm({
  open,
  onOpenChange,
  merchant,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  merchant: FinanceMerchant | null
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
  const { picker, openPicker, closeHandlerFor } = usePicker<
    "none" | "category"
  >("none")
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
    categoryType: categoryTypeFrom(pickedType, selectedCategory?.type),
    setPickedType,
    suggested: merchant ? hasSuggestedCategory(merchant) : false,
    previewDomain,
    previewLogo,
    conflictMerchantId,
    setConflictMerchantId,
  }
}
