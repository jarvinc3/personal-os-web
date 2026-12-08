"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useMemo } from "react"
import { useForm, useWatch } from "react-hook-form"

import { useDiscardChanges } from "@/src/modules/finance/shared/hooks/forms/use-discard-changes"
import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import type {
  FinanceCategory,
  FinanceCategoryType,
} from "@/src/modules/finance/shared/types/entities.types"
import { suggestCategoryEmojis } from "@/src/modules/finance/catalog/components/categories/category-emoji-catalog"
import {
  categorySchema,
  type CategoryFormValues,
} from "@/src/modules/finance/catalog/lib/category-form"

function toFormValues(
  category: FinanceCategory | null,
  defaultType: FinanceCategoryType
): CategoryFormValues {
  return {
    name: category?.name ?? "",
    icon: category?.icon ?? "",
    color: category?.color ?? "",
    parentId: category?.parentId ?? CATALOG_NONE,
    type: category?.type ?? defaultType,
  }
}
import { usePicker } from "@/src/shared/hooks/use-picker"

export function useCategorySheetForm({
  open,
  onOpenChange,
  category,
  categories,
  defaultType = "EXPENSE",
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  category: FinanceCategory | null
  categories: FinanceCategory[]
  defaultType?: FinanceCategoryType
}) {
  const isEdit = Boolean(category)
  const isSystem = Boolean(category?.isSystem)
  const typeLocked = isSystem || isEdit
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isDirty },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: toFormValues(category, defaultType),
  })
  const { requestOpenChange, discardChangesDialog } = useDiscardChanges({
    isDirty,
    onOpenChange,
  })
  const name = useWatch({ control, name: "name" })
  const icon = useWatch({ control, name: "icon" })
  const color = useWatch({ control, name: "color" })
  const selectedType = useWatch({ control, name: "type" })
  const parentId = useWatch({ control, name: "parentId" })
  const emojiSuggestions = useMemo(() => suggestCategoryEmojis(name), [name])
  const { picker, openPicker, closeHandlerFor } = usePicker<"none" | "parent">(
    "none"
  )
  const selectedParent = categories.find((item) => item.id === parentId) ?? null

  useEffect(() => {
    if (open) {
      reset(toFormValues(category, defaultType))
    }
  }, [open, category, defaultType, reset])

  useEffect(() => {
    if (!open) {
      return
    }
    const parent = categories.find((item) => item.id === parentId)
    if (parent && parent.type !== selectedType) {
      setValue("parentId", CATALOG_NONE)
    }
  }, [open, parentId, selectedType, categories, setValue])

  useEffect(() => {
    if (!open || isSystem || color.trim()) {
      return
    }
    const parent = categories.find((item) => item.id === parentId)
    if (parent?.color) {
      setValue("color", parent.color)
    }
  }, [open, isSystem, color, parentId, categories, setValue])

  return {
    control,
    errors,
    handleSubmit,
    setValue,
    isEdit,
    isSystem,
    typeLocked,
    name,
    icon,
    color,
    selectedType,
    selectedParent,
    emojiSuggestions,
    picker,
    openPicker,
    closeHandlerFor,
    requestOpenChange,
    discardChangesDialog,
  }
}
