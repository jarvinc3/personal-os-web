"use client"

import { GmailStatusGlyph } from "@/src/modules/intelligence/components/gmail-status-glyph"
import { useRetryClock } from "@/src/modules/intelligence/hooks/use-retry-clock"
import { formatRetryCountdown } from "@/src/modules/intelligence/lib/retry-countdown"
import type { GmailStatus } from "@/src/modules/intelligence/gmail-status"
import {
  ALERT_TONE_CLASS_NAME,
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/src/shared/components/ui/alert"
import { Badge } from "@/src/shared/components/ui/badge"
import { Button } from "@/src/shared/components/ui/button"
import { Clock3, LoaderCircle, Mail, RefreshCw } from "lucide-react"

type GmailStatusAlertProps = {
  status: GmailStatus
  retryAt: number | undefined
  primaryBusy: boolean
  onPrimary: () => void
}

/** Current Gmail state, its retry countdown and the primary action. */
export function GmailStatusAlert({
  status,
  retryAt,
  primaryBusy,
  onPrimary,
}: GmailStatusAlertProps) {
  const now = useRetryClock(retryAt)
  const PrimaryActionIcon = status.primaryAction === "sync" ? RefreshCw : Mail

  return (
    <Alert
      variant="default"
      className={status.tone ? ALERT_TONE_CLASS_NAME[status.tone] : undefined}
      role="status"
    >
      <GmailStatusGlyph status={status} className="size-4 shrink-0" />
      <AlertTitle>{status.title}</AlertTitle>
      <AlertDescription>
        {status.description}
        {retryAt !== undefined ? (
          <span className="mt-2 flex">
            <Badge
              variant="secondary"
              className="h-7 gap-1.5 px-3 font-mono text-sm tabular-nums"
              aria-live="off"
            >
              <Clock3 className="size-3.5" aria-hidden="true" />
              {formatRetryCountdown(retryAt, now)}
            </Badge>
          </span>
        ) : null}
      </AlertDescription>
      {status.primaryAction ? (
        <AlertAction>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={onPrimary}
            disabled={primaryBusy}
          >
            {primaryBusy ? (
              <LoaderCircle className="animate-spin" aria-hidden="true" />
            ) : (
              <PrimaryActionIcon aria-hidden="true" />
            )}
            {status.primaryLabel}
          </Button>
        </AlertAction>
      ) : null}
    </Alert>
  )
}
