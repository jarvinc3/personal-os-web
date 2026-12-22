import { AccountProductRow } from "@/src/modules/finance/shared/components/product-rows/account-product-row"
import { CardProductRow } from "@/src/modules/finance/shared/components/product-rows/card-product-row"
import { Money } from "@/src/modules/finance/shared/components/money"
import type {
  FinanceAccount,
  FinanceCard,
  FinanceTransaction,
} from "@/src/modules/finance/shared/types/entities.types"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import {
  isCardPaymentTransaction,
  transferDirectionLabel,
} from "@/src/modules/finance/shared/lib/ledger/transactions/transactions-query"
import { DetailField } from "@/src/modules/finance/transactions/components/transaction-detail/detail-field"
import {
  crossCurrencyRate,
  transferRateLabel,
} from "@/src/modules/finance/transactions/lib/transfer/transfer-fx"

function findAccount(
  accounts: readonly FinanceAccount[],
  id: string | null
): FinanceAccount | null {
  if (!id) {
    return null
  }
  return accounts.find((item) => item.id === id) ?? null
}

function findCard(
  cards: readonly FinanceCard[],
  id: string | null
): FinanceCard | null {
  if (!id) {
    return null
  }
  return cards.find((item) => item.id === id) ?? null
}

function rateNote(isCardPayment: boolean): string {
  if (isCardPayment) {
    return "La tasa es la del día."
  }
  return "La tasa es la del día. Edita la transferencia para indicar la tasa o el monto que recibiste."
}

function OriginField({
  transaction,
  accounts,
  cards,
  display,
}: {
  transaction: FinanceTransaction
  accounts: readonly FinanceAccount[]
  cards: readonly FinanceCard[]
  display: FinanceMoneyDisplay
}) {
  const originCard = findCard(cards, transaction.cardId)
  const originAccount = findAccount(accounts, transaction.accountId)

  if (originCard) {
    return (
      <DetailField label="Origen">
        <CardProductRow
          card={originCard}
          accounts={accounts}
          display={display}
          variant="compact"
        />
      </DetailField>
    )
  }
  if (originAccount) {
    return (
      <DetailField label="Origen">
        <AccountProductRow
          account={originAccount}
          display={display}
          variant="compact"
        />
      </DetailField>
    )
  }
  return (
    <DetailField label="Origen">
      <span className="text-sm">
        {transaction.accountName ?? transaction.cardName ?? "—"}
      </span>
    </DetailField>
  )
}

function DestinationField({
  transaction,
  accounts,
  cards,
  display,
}: {
  transaction: FinanceTransaction
  accounts: readonly FinanceAccount[]
  cards: readonly FinanceCard[]
  display: FinanceMoneyDisplay
}) {
  const destinationCard = findCard(cards, transaction.transferToCardId)
  const destinationAccount = findAccount(
    accounts,
    transaction.transferToAccountId
  )

  if (destinationCard) {
    return (
      <DetailField label="Destino">
        <CardProductRow
          card={destinationCard}
          accounts={accounts}
          display={display}
          variant="compact"
        />
      </DetailField>
    )
  }
  if (destinationAccount) {
    return (
      <DetailField label="Destino">
        <AccountProductRow
          account={destinationAccount}
          display={display}
          variant="compact"
        />
      </DetailField>
    )
  }
  return (
    <DetailField label="Destino">
      <span className="text-sm">
        {transaction.transferToAccountName ??
          transaction.transferToCardName ??
          "—"}
      </span>
    </DetailField>
  )
}

function RateField({
  rateLabel,
  estimated,
  isCardPayment,
}: {
  rateLabel: string | null
  estimated: boolean
  isCardPayment: boolean
}) {
  if (!rateLabel && !estimated) {
    return null
  }
  if (!rateLabel) {
    return (
      <p className="text-xs text-muted-foreground">{rateNote(isCardPayment)}</p>
    )
  }
  return (
    <DetailField label={estimated ? "Tasa estimada" : "Tasa"}>
      <span className="text-sm tabular-nums">{rateLabel}</span>
      {estimated ? (
        <p className="mt-1 text-xs text-muted-foreground">
          {rateNote(isCardPayment)}
        </p>
      ) : null}
    </DetailField>
  )
}

type TransactionTransferDetailsProps = {
  transaction: FinanceTransaction
  accounts: readonly FinanceAccount[]
  cards: readonly FinanceCard[]
  display: FinanceMoneyDisplay
}

export function TransactionTransferDetails({
  transaction,
  accounts,
  cards,
  display,
}: TransactionTransferDetailsProps) {
  const formatLocale = useFormatLocale()
  const isCardPayment = isCardPaymentTransaction(transaction)
  const crossRate = crossCurrencyRate(transaction)
  const rateLabel = crossRate
    ? transferRateLabel({ ...crossRate, locale: formatLocale })
    : null

  return (
    <>
      <OriginField
        transaction={transaction}
        accounts={accounts}
        cards={cards}
        display={display}
      />

      <DestinationField
        transaction={transaction}
        accounts={accounts}
        cards={cards}
        display={display}
      />

      <DetailField label="Ruta">
        <span className="text-sm">{transferDirectionLabel(transaction)}</span>
      </DetailField>

      <RateField
        rateLabel={rateLabel}
        estimated={Boolean(transaction.transferEstimated)}
        isCardPayment={isCardPayment}
      />

      {transaction.transferToAmount ? (
        <DetailField label="Monto recibido">
          <Money
            value={transaction.transferToAmount}
            display={{
              ...display,
              currency: transaction.transferToCurrency ?? transaction.currency,
            }}
          />
        </DetailField>
      ) : null}
    </>
  )
}
