"use client"

import type { SubmitHandler } from "react-hook-form"

import type { InstitutionFormValues } from "@/src/modules/finance/institutions/lib/institution-form"
import {
  useCreateInstitution,
  useUpdateInstitution,
  useUploadInstitutionLogo,
} from "@/src/modules/finance/shared/hooks/accounts/use-institutions"
import { buildCreateInstitutionBody } from "@/src/modules/finance/shared/lib/catalog/catalog-payloads"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import type { FinanceInstitution } from "@/src/modules/finance/shared/types/entities.types"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

type UseInstitutionSaveInput = {
  institution: FinanceInstitution | null
  logoFile: File | null
  onCreated?: (institution: FinanceInstitution) => void
  onDone: () => void
  onInstitutionCreated: (institutionId: string) => void
}

export function useInstitutionSave({
  institution,
  logoFile,
  onCreated,
  onDone,
  onInstitutionCreated,
}: UseInstitutionSaveInput) {
  const createMutation = useCreateInstitution()
  const updateMutation = useUpdateInstitution()
  const uploadMutation = useUploadInstitutionLogo()
  const isPending =
    createMutation.isPending ||
    updateMutation.isPending ||
    uploadMutation.isPending

  const save: SubmitHandler<InstitutionFormValues> = async (values) => {
    const payload = buildCreateInstitutionBody(values, {
      isUpdate: Boolean(institution),
    })
    if (!payload.ok) {
      appToast.error({ text1: payload.error })
      return
    }
    try {
      const saved = institution
        ? await updateMutation.mutateAsync({
            id: institution.id,
            body: payload.body,
          })
        : await createMutation.mutateAsync(payload.body)
      if (logoFile) {
        await uploadMutation.mutateAsync({ id: saved.id, file: logoFile })
      }
      appToast.success({
        text1: institution ? "Institución actualizada" : "Institución creada",
      })
      if (institution) {
        onDone()
        return
      }
      if (onCreated) {
        onCreated(saved)
        return
      }
      onInstitutionCreated(saved.id)
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  return { isPending, save }
}
