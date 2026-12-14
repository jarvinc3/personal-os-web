"use client"

import { MailWarningIcon } from "lucide-react"

import { useImportReviewQueue } from "@/src/modules/finance/imports-review/hooks/use-import-review-queue"
import { isImportReviewEndpointUnavailable } from "@/src/modules/finance/imports-review/lib/import-review-view"
import { FinanceHeroShortcut } from "@/src/modules/finance/shared/components/layout/finance-hero-shortcut"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"

type ImportsReviewEntryProps = {
  isEnabled: boolean
}

/**
 * Atajo del grupo de Productos a la cola de imports del correo. Se esconde
 * cuando no hay pendientes o cuando el entorno no tiene el endpoint desplegado.
 */
export function ImportsReviewEntry({ isEnabled }: ImportsReviewEntryProps) {
  const queueQuery = useImportReviewQueue(isEnabled)

  if (isImportReviewEndpointUnavailable(queueQuery.error)) {
    return null
  }

  const pending = queueQuery.data?.length ?? 0
  if (pending === 0) {
    return null
  }

  return (
    <FinanceHeroShortcut
      href={APP_ROUTES.app.financeImportsReview}
      icon={MailWarningIcon}
      label="Imports"
      count={pending}
    />
  )
}
