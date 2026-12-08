"use client"

import { CircleAlertIcon } from "lucide-react"

import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/src/shared/components/ui/alert"
import { Button } from "@/src/shared/components/ui/button"

type SubscriptionPaymentMethodAlertProps = {
  onAssign: () => void
}

export function SubscriptionPaymentMethodAlert({
  onAssign,
}: SubscriptionPaymentMethodAlertProps) {
  return (
    <Alert variant="destructive">
      <CircleAlertIcon />
      <AlertTitle>Sin método de pago</AlertTitle>
      <AlertDescription>
        Los pagos de esta suscripción no afectan ningún saldo.
      </AlertDescription>
      <AlertAction>
        <Button type="button" size="sm" variant="outline" onClick={onAssign}>
          Asignar
        </Button>
      </AlertAction>
    </Alert>
  )
}
