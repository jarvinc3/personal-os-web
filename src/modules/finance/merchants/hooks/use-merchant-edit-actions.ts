"use client"

import { useMemo } from "react"
import type { UseFormHandleSubmit, UseFormSetValue } from "react-hook-form"

import { merchantIdFromConflict } from "@/src/config/api-client.utils"
import {
  useCreateMerchant,
  useDeleteMerchantLogo,
  useUpdateMerchant,
  useUploadMerchantLogo,
} from "@/src/modules/finance/shared/hooks/accounts/use-merchants"
import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type {
  FinanceMerchant,
  FinanceMerchantKind,
} from "@/src/modules/finance/shared/types/entities.types"
import type { MerchantFormValues } from "@/src/modules/finance/merchants/lib/merchant-form"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { createSheetSubmit } from "@/src/shared/lib/interaction/sheet-form"

export function useMerchantEditActions({
  merchant,
  isCreate,
  kind = "MERCHANT",
  onCreated,
  onOpenChange,
  handleSubmit,
  setValue,
  setConflictMerchantId,
}: {
  merchant: FinanceMerchant | null
  isCreate: boolean
  kind?: FinanceMerchantKind
  onCreated?: (merchant: FinanceMerchant) => void
  onOpenChange: (open: boolean) => void
  handleSubmit: UseFormHandleSubmit<MerchantFormValues>
  setValue: UseFormSetValue<MerchantFormValues>
  setConflictMerchantId: (id: string | null) => void
}) {
  const updateMutation = useUpdateMerchant()
  const createMutation = useCreateMerchant()
  const logoMutation = useUploadMerchantLogo()
  const deleteLogoMutation = useDeleteMerchantLogo()
  // La subida del logo no bloquea la hoja: el propio campo muestra su avance.
  const isPending =
    createMutation.isPending ||
    updateMutation.isPending ||
    deleteLogoMutation.isPending
  const submitForm = useMemo(
    () => createSheetSubmit(handleSubmit),
    [handleSubmit]
  )

  const onSubmit = submitForm(async (values: MerchantFormValues) => {
    setConflictMerchantId(null)
    const body = {
      categoryId: values.categoryId === CATALOG_NONE ? null : values.categoryId,
      aliases: values.aliases,
      ...(values.domain === undefined ? {} : { domain: values.domain }),
    }
    try {
      if (isCreate) {
        const created = await createMutation.mutateAsync({
          name: values.name.trim(),
          ...body,
          kind,
        })
        appToast.success({
          text1: kind === "ORIGIN" ? "Origen creado" : "Comercio creado",
        })
        onCreated?.(created)
      } else {
        if (!merchant) {
          return
        }
        await updateMutation.mutateAsync({
          id: merchant.id,
          body: { name: values.name.trim(), ...body },
        })
        if (values.removeLogo) {
          await deleteLogoMutation.mutateAsync(merchant.id)
        }
        appToast.success({ text1: "Comercio actualizado" })
      }
      onOpenChange(false)
    } catch (error) {
      const existingId = merchantIdFromConflict(error)
      if (existingId) {
        setConflictMerchantId(existingId)
        return
      }
      appToast.error({ text1: financeErrorMessage(error) })
    }
  })

  /** «Confirmar» deja la categoría sugerida como puesta a mano. */
  async function confirmSuggestedCategory() {
    if (!merchant?.categoryId) {
      return
    }
    try {
      await updateMutation.mutateAsync({
        id: merchant.id,
        body: { categoryId: merchant.categoryId },
      })
      appToast.success({ text1: "Categoría confirmada" })
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  /** La zona de subida muestra el motivo si falla, así que el error se relanza. */
  async function onPickLogo(file: File) {
    if (!merchant) {
      return
    }
    try {
      await logoMutation.mutateAsync({ id: merchant.id, file })
      setValue("removeLogo", false)
      setValue("domain", undefined)
    } catch (error) {
      throw new Error(financeErrorMessage(error), { cause: error })
    }
  }

  return {
    isPending,
    isUploadingLogo: logoMutation.isPending,
    onSubmit,
    confirmSuggestedCategory,
    onPickLogo,
  }
}
