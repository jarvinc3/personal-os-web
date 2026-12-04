"use client"

import { Button } from "@/src/shared/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { LoaderCircle, Mail } from "lucide-react"

type GmailConnectEmptyProps = {
  connectBusy: boolean
  onConnect: () => void
}

/** Empty state of a mailbox that was never connected. */
export function GmailConnectEmpty({
  connectBusy,
  onConnect,
}: GmailConnectEmptyProps) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Mail aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>Conecta tu correo</EmptyTitle>
        <EmptyDescription>
          Elige desde cuándo importar antes de conectar. Puedes revocar el
          consentimiento desde Privacidad.
        </EmptyDescription>
      </EmptyHeader>
      <Button type="button" onClick={onConnect} disabled={connectBusy}>
        {connectBusy ? (
          <LoaderCircle className="animate-spin" aria-hidden="true" />
        ) : (
          <Mail aria-hidden="true" />
        )}
        Conectar Gmail
      </Button>
    </Empty>
  )
}
