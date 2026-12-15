"use client"

import { ApiError } from "@/src/config/api-client"
import { PublicShareDetailSheet } from "@/src/modules/finance/receivables/components/public-share-detail-sheet"
import { PublicShareItems } from "@/src/modules/finance/receivables/components/public-share-items"
import { PublicShareNotFound } from "@/src/modules/finance/receivables/components/public-share-not-found"
import {
  formatPublicShareUpdatedAt,
  type PublicReceivableShareCurrencyTotal,
} from "@/src/modules/finance/receivables/lib/public-receivable-share"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { FinanceProgressHero } from "@/src/modules/finance/shared/components/layout/progress-hero"
import { Money } from "@/src/modules/finance/shared/components/money"
import { amountRatioPct } from "@/src/modules/finance/shared/lib/planning/planning-lists"
import { usePublicReceivableShare } from "@/src/modules/finance/shared/hooks/planning/use-receivable-shares"
import { DEFAULT_LOCALE } from "@/src/modules/settings/lib/preferences/locale-options"
import { AppLogo } from "@/src/shared/components/shell/app-logo"
import { Spinner } from "@/src/shared/components/ui/spinner"
import {
  ACCENT_FALLBACK_COLOR,
  accentSurfaceGradient,
} from "@/src/shared/lib/format/accent-gradient"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"

/**
 * Display for a visitor without a session: there are no finance settings to
 * read, and every amount is shown in the currency of its own cobro.
 */
const PUBLIC_DISPLAY = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: DEFAULT_LOCALE,
}

function pendingAmountLabel(
  totals: readonly PublicReceivableShareCurrencyTotal[]
) {
  if (totals.length === 0) {
    return "—"
  }
  return totals.map((total, index) => (
    <span key={total.currency}>
      {index > 0 ? " + " : null}
      <Money
        value={total.pending}
        display={{ ...PUBLIC_DISPLAY, currency: total.currency }}
      />
    </span>
  ))
}

type PublicReceivableShareScreenProps = {
  token: string
}

export function PublicReceivableShareScreen({
  token,
}: PublicReceivableShareScreenProps) {
  const shareQuery = usePublicReceivableShare(token)
  // El cobro elegido va en `sheetId` (su `ref`), así recargar reabre el mismo.
  const itemSheet = useSheetParam(FINANCE_SHEET_KEYS.publicReceivableDetail)
  const share = shareQuery.data

  if (shareQuery.isPending) {
    return (
      <div className="flex min-h-screen w-full flex-1 items-center justify-center">
        <Spinner className="size-6" />
      </div>
    )
  }

  if (!share) {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-2xl items-center p-4 md:px-6">
        <PublicShareNotFound
          notFound={
            shareQuery.error instanceof ApiError &&
            shareQuery.error.status === 404
          }
          error={shareQuery.error}
          onRetry={() => void shareQuery.refetch()}
          isRetrying={shareQuery.isFetching}
        />
      </div>
    )
  }

  const pendingLabel = pendingAmountLabel(share.totalsByCurrency)
  const updatedLabel = formatPublicShareUpdatedAt(
    share.updatedAt,
    new Date(),
    PUBLIC_DISPLAY.locale
  )

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-4 pb-16 md:px-6">
      <FinanceProgressHero
        accent={accentSurfaceGradient(ACCENT_FALLBACK_COLOR)}
        decoration={
          <div className="relative z-10 mb-6 flex items-center gap-2">
            <AppLogo size="sm" />
            <span className="text-sm font-medium text-white/90">
              Personal OS
            </span>
          </div>
        }
        media={
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white/20 text-lg font-bold">
            {share.ownerFirstName.slice(0, 1).toUpperCase()}
          </span>
        }
        title={`${share.ownerFirstName} te comparte tus cobros`}
        subtitle={`Hola, ${share.debtorName}`}
        metricLabel="Total pendiente"
        metricValue={pendingLabel}
        progressRows={share.totalsByCurrency.map((total) => {
          const money = { ...PUBLIC_DISPLAY, currency: total.currency }
          const progress = amountRatioPct(total.paid, total.amount) ?? 0
          return {
            key: total.currency,
            progress,
            label: `Cobrado en ${total.currency}`,
            startCaption: (
              <>
                <Money value={total.paid} display={money} />
                {" pagado · "}
                {Math.round(progress)}%
              </>
            ),
            endCaption: (
              <>
                Total <Money value={total.amount} display={money} />
              </>
            ),
          }
        })}
      />

      <PublicShareItems
        items={share.items}
        display={PUBLIC_DISPLAY}
        onOpen={(ref) => itemSheet.setOpen(true, ref)}
      />

      <div className="flex flex-col items-center gap-2 text-center text-xs text-muted-foreground">
        <p>Toca un cobro para ver su detalle</p>
        {updatedLabel ? <p>{updatedLabel}</p> : null}
        <p>
          Hecho con <span className="font-semibold">Personal OS</span> · Solo
          lectura
        </p>
      </div>

      <PublicShareDetailSheet
        open={itemSheet.open}
        onOpenChange={itemSheet.setOpen}
        item={
          share.items.find((item) => item.ref === itemSheet.sheetId) ?? null
        }
        ownerFirstName={share.ownerFirstName}
        display={PUBLIC_DISPLAY}
      />
    </div>
  )
}
