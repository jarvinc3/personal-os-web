"use client"

import { AccountDetailHero } from "@/src/modules/finance/accounts/components/account-detail-hero"
import { ACCOUNT_DELETE_DESCRIPTION } from "@/src/modules/finance/accounts/hooks/use-account-removal"
import { AccountDetailOptions } from "@/src/modules/finance/accounts/components/account-detail-options-sheet"
import { AccountDetailSections } from "@/src/modules/finance/accounts/components/account-detail-sections"
import { AccountDetailSheets } from "@/src/modules/finance/accounts/components/account-detail-sheets"
import { useAccountDetail } from "@/src/modules/finance/accounts/hooks/use-account-detail"
import { useAccountDetailSheets } from "@/src/modules/finance/accounts/hooks/use-account-detail-sheets"
import { useAccountRemoval } from "@/src/modules/finance/accounts/hooks/use-account-removal"
import { FinanceGate } from "@/src/modules/finance/layout/finance-gate"
import { MissingRecord } from "@/src/modules/finance/shared/components/layout/missing-record"
import { RecordRemovalDialogs } from "@/src/modules/finance/shared/components/record-removal-dialogs"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { Button } from "@/src/shared/components/ui/button"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useBackTo } from "@/src/shared/hooks/use-back-to"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"
import { MoreVerticalIcon, WalletIcon } from "lucide-react"
import { usePathname } from "next/navigation"

type AccountDetailScreenProps = {
  accountId: string
}

export function AccountDetailScreen({ accountId }: AccountDetailScreenProps) {
  return (
    <FinanceGate>
      <AccountDetailScreenBody accountId={accountId} />
    </FinanceGate>
  )
}

function AccountDetailScreenBody({ accountId }: AccountDetailScreenProps) {
  const pathname = usePathname()
  const detail = useAccountDetail(accountId)
  const sheets = useAccountDetailSheets()
  const removal = useAccountRemoval({
    account: detail.account,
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
          className="size-9 rounded-full"
          aria-label="Opciones de la cuenta"
          onClick={() => sheets.options.setOpen(true)}
        >
          <MoreVerticalIcon />
        </Button>
      ),
      accentColor: detail.accent,
    },
    [
      detail.account?.id,
      detail.accent,
      detail.title,
      sheets.options.setOpen,
      handleBack,
    ]
  )

  if (detail.isPending && !detail.account) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner className="size-6" />
      </div>
    )
  }

  const account = detail.account

  if (!account) {
    return (
      <MissingRecord
        icon={WalletIcon}
        title="No encontramos esta cuenta"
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

      <AccountDetailHero
        account={account}
        money={detail.money}
        accent={detail.accent}
        monthChip={detail.monthChip}
        monthTotals={detail.monthTotals}
      />
      <AccountDetailSections
        accountId={account.id}
        enabled={detail.isEnabled}
        money={detail.money}
        pathname={pathname}
        movementSources={detail.movementSources}
        drifts={detail.drifts}
        reconciliations={detail.reconciliations}
        recalculatePending={detail.recalculatePending}
        onRecalculate={detail.onRecalculate}
      />

      <AccountDetailOptions
        open={sheets.options.open}
        onOpenChange={sheets.options.setOpen}
        name={account.name}
        busy={removal.busy}
        actions={{
          onEdit: () => sheets.account.setOpen(true),
          onAdjustBalance: () => sheets.balance.setOpen(true),
          onReconcile: () => sheets.reconciliation.setOpen(true),
          onHistory: () => sheets.history.setOpen(true),
          onArchive: removal.requestArchive,
          onDelete: removal.requestDelete,
        }}
      />

      <RecordRemovalDialogs
        {...removal.dialogs}
        deleteDescription={ACCOUNT_DELETE_DESCRIPTION}
      />

      <AccountDetailSheets
        account={account}
        institutions={detail.institutions}
        money={detail.money}
        baseCurrency={detail.baseCurrency}
        sheets={sheets}
      />
    </>
  )
}
