"use client"

import {
  ALERT_TONE_CLASS_NAME,
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/src/shared/components/ui/alert"
import { Button } from "@/src/shared/components/ui/button"
import { AlertCircle, RefreshCw } from "lucide-react"

type MessagesRateLimitAlertProps = {
  retrying: boolean
  onRetry: () => void
}

/** Notice that the API is rate-limiting the messages list. */
export function MessagesRateLimitAlert({
  retrying,
  onRetry,
}: MessagesRateLimitAlertProps) {
  return (
    <Alert
      variant="default"
      className={ALERT_TONE_CLASS_NAME.warning}
      role="status"
    >
      <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
      <AlertTitle>Demasiadas solicitudes a la lista</AlertTitle>
      <AlertDescription>
        {retrying
          ? "La lista conserva los correos cargados. Reintentando sin recargar."
          : "La lista conserva los correos cargados. El API limitó las solicitudes; se reintentará con una espera acotada o puedes reintentar ahora."}
      </AlertDescription>
      <AlertAction>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onRetry}
          disabled={retrying}
        >
          <RefreshCw aria-hidden="true" /> Reintentar
        </Button>
      </AlertAction>
    </Alert>
  )
}
