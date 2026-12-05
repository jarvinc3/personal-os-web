"use client"

import { CardDetailContent } from "@/src/modules/finance/cards/components/card-detail-content"
import { CardDetailHero } from "@/src/modules/finance/cards/components/card-detail-hero"
import { CardDetailOptions } from "@/src/modules/finance/cards/components/card-detail-options"
import { CardDetailSheets } from "@/src/modules/finance/cards/components/card-detail-sheets"
import { useCardDetail } from "@/src/modules/finance/cards/hooks/use-card-detail"
import { useCardDetailSheets } from "@/src/modules/finance/cards/hooks/use-card-detail-sheets"
import { useCardRemoval } from "@/src/modules/finance/cards/hooks/use-card-removal"
import { FinanceGate } from "@/src/modules/finance/layout/finance-gate"
import { MissingRecord } from "@/src/modules/finance/shared/components/layout/missing-record"
import { RecordRemovalDialogs } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { Button } from "@/src/shared/components/ui/button"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useBackTo } from "@/src/shared/hooks/use-back-to"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"
import { MoreVerticalIcon, CreditCardIcon } from "lucide-react"
import { usePathname, useRouter } from "next/navigation"

const DELETE_DESCRIPTION =
  "Se eliminan sus movimientos y sus estados de cuenta. No se puede deshacer."

type CardDetailScreenProps = {
  cardId: string
}

export function CardDetailScreen({ cardId }: CardDetailScreenProps) {
  return (
    <FinanceGate>
      <CardDetailScreenBody cardId={cardId} />
    </FinanceGate>
  )
}

function CardDetailScreenBody({ cardId }: CardDetailScreenProps) {
  const router = useRouter()
  const pathname = usePathname()
  const detail = useCardDetail(cardId)
  const sheets = useCardDetailSheets()
  const removal = useCardRemoval({
    card: detail.card,
    closeOptions: () => sheets.options.setOpen(false),
  })
  const handleBack = useBackTo(detail.backHref)

  usePageHeader(
    {
      variant: "secondary",
      title: detail.title,
      onBack: handleBack,
      actions: (
        <Button
          variant="outline"
          size="icon"
          className="size-9 rounded-full border-border"
          aria-label="Opciones de la tarjeta"
          onClick={() => sheets.options.setOpen(true)}
        >
          <MoreVerticalIcon />
        </Button>
      ),
      accentColor: detail.card?.color ?? undefined,
    },
    [
      detail.card?.id,
      detail.card?.color,
      detail.title,
      sheets.options.setOpen,
      handleBack,
    ]
  )

  if (detail.isPending && !detail.card) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner className="size-6" />
      </div>
    )
  }

  const card = detail.card

  if (!card) {
    return (
      <MissingRecord
        icon={CreditCardIcon}
        title="No encontramos esta tarjeta"
        description="Puede que se haya archivado o borrado."
        backHref={APP_ROUTES.app.financeProducts}
        backLabel="Volver a Productos"
      />
    )
  }
  return (
    <>
      {detail.loadErrorMessage ? (
        <div className="mb-3">
          <ErrorState
            message={detail.loadErrorMessage}
            onRetry={detail.retry}
            isRetrying={detail.isRetrying}
          />
        </div>
      ) : null}
      <CardDetailHero
        card={card}
        balances={detail.balances}
        money={detail.money}
      />
      <CardDetailContent
        card={card}
        enabled={detail.isEnabled}
        isCredit={detail.isCredit}
        money={detail.money}
        pathname={pathname}
        drifts={detail.drifts}
        reconciliations={detail.reconciliations}
        recalculatePending={detail.recalculatePending}
        onRecalculate={detail.onRecalculate}
        statements={detail.statements}
        upcomingCycle={detail.upcomingCycle}
      />
      <CardDetailOptions
        open={sheets.options.open}
        onOpenChange={sheets.options.setOpen}
        name={card.name}
        isCredit={detail.isCredit}
        busy={removal.busy}
        actions={{
          onPay: () => sheets.payment.setOpen(true),
          onReconcile: () => sheets.reconciliation.setOpen(true),
          onEdit: () => router.push(APP_ROUTES.app.financeCardEdit(card.id)),
          onAdjustBalance: () => sheets.balance.setOpen(true),
          onHistory: () => sheets.history.setOpen(true),
          onArchive: removal.requestArchive,
          onDelete: removal.requestDelete,
        }}
      />
      <RecordRemovalDialogs
        {...removal.dialogs}
        deleteDescription={DELETE_DESCRIPTION}
      />
      <CardDetailSheets
        card={card}
        money={detail.money}
        baseCurrency={detail.baseCurrency}
        currencies={detail.balances.map((balance) => balance.currency)}
        primaryBalance={detail.balances[0]}
        firstStatement={detail.statements.first}
        sheets={sheets}
      />
    </>
  )
}
