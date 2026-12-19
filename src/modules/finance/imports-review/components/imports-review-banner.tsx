"use client"

import { ChevronRightIcon, MailWarningIcon } from "lucide-react"
import Link from "next/link"

import { useImportReviewQueue } from "@/src/modules/finance/imports-review/hooks/use-import-review-queue"
import {
  importReviewPendingLabel,
  shouldShowImportReviewBanner,
} from "@/src/modules/finance/imports-review/lib/import-review-view"
import {
  ALERT_SOFT_TONE_CLASS_NAME,
  Alert,
  AlertAction,
  AlertTitle,
} from "@/src/shared/components/ui/alert"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"

type ImportsReviewBannerProps = {
  isEnabled: boolean
}

/**
 * Aviso compacto arriba de Movimientos cuando la cola de imports tiene
 * pendientes. Solo enlaza a la revisión; no mezcla esos correos con el diario.
 */
export function ImportsReviewBanner({ isEnabled }: ImportsReviewBannerProps) {
  const queueQuery = useImportReviewQueue(isEnabled)
  const count = queueQuery.data?.length ?? 0

  if (
    !shouldShowImportReviewBanner({
      isEnabled,
      error: queueQuery.error,
      count,
    })
  ) {
    return null
  }

  const label = importReviewPendingLabel(count)

  return (
    <Link
      href={APP_ROUTES.app.financeImportsReview}
      className={cn(
        "block rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        PRESSABLE_CLASS
      )}
    >
      <Alert
        role="status"
        className={cn(
          ALERT_SOFT_TONE_CLASS_NAME.warning,
          "relative py-2.5 transition-colors hover:bg-warning/15"
        )}
      >
        <MailWarningIcon aria-hidden />
        <AlertTitle>{label}</AlertTitle>
        <AlertAction className="top-1/2 -translate-y-1/2">
          <ChevronRightIcon className="size-4 shrink-0" aria-hidden />
        </AlertAction>
      </Alert>
    </Link>
  )
}
