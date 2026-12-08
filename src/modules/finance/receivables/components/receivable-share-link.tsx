"use client"

import {
  BanIcon,
  CopyIcon,
  LinkIcon,
  MessageCircleIcon,
  ShieldCheckIcon,
} from "lucide-react"

import {
  maskShareUrl,
  whatsAppShareHref,
  type FinanceReceivableShare,
} from "@/src/modules/finance/receivables/lib/receivable-share"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { Badge } from "@/src/shared/components/ui/badge"
import { Button, buttonVariants } from "@/src/shared/components/ui/button"
import { cn } from "@/src/shared/lib/utils"

const WHATSAPP_BUTTON_CLASS =
  "flex-1 bg-[#25D366] text-white hover:bg-[#25D366]/90"

type ReceivableShareLinkProps = {
  share: FinanceReceivableShare
  pendingLabel: string
  receivablesCount: number
  isRevoking: boolean
  onCopy: () => void
  onRevoke: () => void
  onRegenerate: () => void
}

export function ReceivableShareLink({
  share,
  pendingLabel,
  receivablesCount,
  isRevoking,
  onCopy,
  onRevoke,
  onRegenerate,
}: ReceivableShareLinkProps) {
  return (
    <>
      <SummarySection title="Link generado" icon={LinkIcon}>
        <div className="flex items-center justify-between gap-2 px-2">
          <span className="truncate text-sm text-muted-foreground">
            {maskShareUrl(share.url)}
          </span>
          <Badge variant={share.isActive ? "success" : "destructive"}>
            {share.isActive ? "Activo" : "Revocado"}
          </Badge>
        </div>

        {share.isActive ? (
          <div className="flex gap-2 px-2 pt-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={onCopy}
            >
              <CopyIcon className="size-4 shrink-0" />
              Copiar
            </Button>
            <a
              href={whatsAppShareHref({
                url: share.url,
                debtorName: share.debtorName,
                count: receivablesCount,
                pendingLabel,
              })}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ className: WHATSAPP_BUTTON_CLASS })
              )}
            >
              <MessageCircleIcon className="size-4 shrink-0" />
              WhatsApp
            </a>
          </div>
        ) : null}
      </SummarySection>

      <p className="flex gap-2 px-1 text-xs text-muted-foreground">
        <ShieldCheckIcon className="size-4 shrink-0" aria-hidden="true" />
        <span>
          Solo lectura. Verá conceptos, montos y lo pendiente; nada de tus
          cuentas. Se actualiza cuando registras pagos y puedes revocarlo cuando
          quieras.
        </span>
      </p>

      {share.isActive ? (
        <Button
          type="button"
          variant="ghost"
          className="text-destructive"
          disabled={isRevoking}
          onClick={onRevoke}
        >
          <BanIcon className="size-4 shrink-0" />
          Revocar link
        </Button>
      ) : (
        <Button type="button" variant="outline" onClick={onRegenerate}>
          <LinkIcon className="size-4 shrink-0" />
          Generar otro link
        </Button>
      )}
    </>
  )
}
