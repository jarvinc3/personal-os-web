"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useForm, useWatch } from "react-hook-form"

import { brandPreviewUrl } from "@/src/modules/finance/shared/components/brand-logo"
import { useCategories } from "@/src/modules/finance/shared/hooks/accounts/use-categories"
import { useDiscardChanges } from "@/src/modules/finance/shared/hooks/forms/use-discard-changes"
import type {
  FinanceMerchant,
  FinanceMerchantKind,
} from "@/src/modules/finance/shared/types/entities.types"
import { hasSuggestedCategory } from "@/src/modules/finance/merchants/lib/merchant-duplicates"
import {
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

function usePendingLogoFile() {
  const [pendingLogoFile, setPendingLogoFileState] = useState<File | null>(null)
  const [pendingLogoPreviewUrl, setPendingLogoPreviewUrl] = useState<
    string | null
  >(null)
  const pendingLogoUrlRef = useRef<string | null>(null)

  const setPendingLogoFile = useCallback((file: File | null) => {
    if (pendingLogoUrlRef.current) {
      URL.revokeObjectURL(pendingLogoUrlRef.current)
      pendingLogoUrlRef.current = null
    }
    const previewUrl = file ? URL.createObjectURL(file) : null
    pendingLogoUrlRef.current = previewUrl
    setPendingLogoFileState(file)
    setPendingLogoPreviewUrl(previewUrl)
  }, [])

  useEffect(() => {
    return () => {
      if (!pendingLogoUrlRef.current) {
        return
      }
      URL.revokeObjectURL(pendingLogoUrlRef.current)
      pendingLogoUrlRef.current = null
    }
  }, [])

  return { pendingLogoFile, pendingLogoPreviewUrl, setPendingLogoFile }
}

function merchantBrandLogoUrl({
  removeLogo,
  previewDomain,
  merchant,
}: {
  removeLogo: boolean
  previewDomain: string | null
  merchant: FinanceMerchant | null
}): string | null {
  if (removeLogo) {
    return null
  }
  if (previewDomain) {
    return brandPreviewUrl(previewDomain)
  }
  return merchant?.logoUrl ?? null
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
  const [aliasDraft, setAliasDraft] = useState("")
  const [conflictMerchantId, setConflictMerchantId] = useState<string | null>(
    null
  )
  const { pendingLogoFile, pendingLogoPreviewUrl, setPendingLogoFile } =
    usePendingLogoFile()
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
      setPendingLogoFile(null)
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
  const brandLogoUrl = merchantBrandLogoUrl({
    removeLogo: values.removeLogo ?? false,
    previewDomain,
    merchant,
  })
  const previewLogo = pendingLogoPreviewUrl ?? brandLogoUrl

  return {
    categories,
    control,
    errors,
    handleSubmit,
    setValue,
    isDirty,
    requestOpenChange,
    closeAfterSave: () => handleOpenChange(false),
    discardChangesDialog,
    picker,
    openPicker,
    closeHandlerFor,
    name: values.name ?? "",
    aliases,
    aliasDraft,
    setAliasDraft,
    selectedCategory,
    initialCategoryType: selectedCategory?.type ?? categoryTypeDefault,
    suggested: merchant ? hasSuggestedCategory(merchant) : false,
    previewDomain,
    brandLogoUrl,
    previewLogo,
    pendingLogoFile,
    pendingLogoPreviewUrl,
    setPendingLogoFile,
    clearPendingLogo: () => setPendingLogoFile(null),
    conflictMerchantId,
    setConflictMerchantId,
  }
}
