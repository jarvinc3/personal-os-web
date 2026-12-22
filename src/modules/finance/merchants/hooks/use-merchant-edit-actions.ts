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

function merchantBody(values: MerchantFormValues) {
  return {
    categoryId: values.categoryId === CATALOG_NONE ? null : values.categoryId,
    aliases: values.aliases,
    ...(values.domain === undefined ? {} : { domain: values.domain }),
  }
}

async function uploadCreatedLogo({
  merchantId,
  file,
  kind,
  logoMutation,
}: {
  merchantId: string
  file: File
  kind: FinanceMerchantKind
  logoMutation: ReturnType<typeof useUploadMerchantLogo>
}): Promise<FinanceMerchant | null> {
  try {
    return await logoMutation.mutateAsync({ id: merchantId, file })
  } catch (error) {
    appToast.error({
      text1:
        kind === "ORIGIN"
          ? "El origen se creó, pero no se pudo subir el logo"
          : "El comercio se creó, pero no se pudo subir el logo",
      text2: financeErrorMessage(error),
    })
    return null
  }
}

type MerchantMutations = {
  createMutation: ReturnType<typeof useCreateMerchant>
  updateMutation: ReturnType<typeof useUpdateMerchant>
  deleteLogoMutation: ReturnType<typeof useDeleteMerchantLogo>
  logoMutation: ReturnType<typeof useUploadMerchantLogo>
}

async function submitMerchantValues({
  values,
  isCreate,
  kind,
  merchant,
  pendingLogoFile,
  onCreated,
  mutations,
}: {
  values: MerchantFormValues
  isCreate: boolean
  kind: FinanceMerchantKind
  merchant: FinanceMerchant | null
  pendingLogoFile: File | null
  onCreated?: (merchant: FinanceMerchant) => void
  mutations: MerchantMutations
}): Promise<void> {
  const { createMutation, updateMutation, deleteLogoMutation, logoMutation } =
    mutations
  const body = merchantBody(values)
  if (isCreate) {
    const created = await createMutation.mutateAsync({
      name: values.name.trim(),
      ...body,
      kind,
    })
    appToast.success({
      text1: kind === "ORIGIN" ? "Origen creado" : "Comercio creado",
    })
    let result = created
    if (pendingLogoFile) {
      const withLogo = await uploadCreatedLogo({
        merchantId: created.id,
        file: pendingLogoFile,
        kind,
        logoMutation,
      })
      if (withLogo) {
        result = withLogo
      }
    }
    onCreated?.(result)
    return
  }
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
  appToast.success({
    text1: kind === "ORIGIN" ? "Origen actualizado" : "Comercio actualizado",
  })
}

export function useMerchantEditActions({
  merchant,
  isCreate,
  kind = "MERCHANT",
  onCreated,
  onOpenChange,
  handleSubmit,
  setValue,
  setConflictMerchantId,
  pendingLogoFile = null,
  onLogoUploaded,
}: {
  merchant: FinanceMerchant | null
  isCreate: boolean
  kind?: FinanceMerchantKind
  onCreated?: (merchant: FinanceMerchant) => void
  onOpenChange: (open: boolean) => void
  handleSubmit: UseFormHandleSubmit<MerchantFormValues>
  setValue: UseFormSetValue<MerchantFormValues>
  setConflictMerchantId: (id: string | null) => void
  /** Logo elegido en el alta: se sube al comercio recién creado. */
  pendingLogoFile?: File | null
  onLogoUploaded?: (file: File | null) => void
}) {
  const updateMutation = useUpdateMerchant()
  const createMutation = useCreateMerchant()
  const logoMutation = useUploadMerchantLogo()
  const deleteLogoMutation = useDeleteMerchantLogo()
  // La subida del logo en edición no bloquea la hoja: el campo muestra su avance.
  const isPending =
    createMutation.isPending ||
    updateMutation.isPending ||
    deleteLogoMutation.isPending ||
    (isCreate && logoMutation.isPending)
  const submitForm = useMemo(
    () => createSheetSubmit(handleSubmit),
    [handleSubmit]
  )

  const onSubmit = submitForm(async (values: MerchantFormValues) => {
    setConflictMerchantId(null)
    try {
      await submitMerchantValues({
        values,
        isCreate,
        kind,
        merchant,
        pendingLogoFile,
        onCreated,
        mutations: {
          createMutation,
          updateMutation,
          deleteLogoMutation,
          logoMutation,
        },
      })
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
      onLogoUploaded?.(file)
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
