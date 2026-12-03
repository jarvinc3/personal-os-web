"use client"

import { FinanceGate } from "@/src/modules/finance/finance-gate"
import { MissingRecord } from "@/src/modules/finance/shared/components/layout/missing-record"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { StatementImportButton } from "@/src/modules/finance/shared/components/statement-import-button"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/use-finance-enabled"
import {
  useApplyStatementImport,
  useDiscardStatementImport,
  useStatementImport,
  useUpdateStatementLine,
} from "@/src/modules/finance/shared/hooks/use-statement-import"
import {
  financeErrorMessage,
  financeLoadErrorMessage,
} from "@/src/modules/finance/shared/lib/finance-error"
import { translateFinanceError } from "@/src/modules/finance/shared/lib/finance-error-messages"
import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger-form"
import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money"
import {
  STATEMENT_IMPORT_LIST_QUERY_KEYS,
  statementImportQueryKey,
} from "@/src/modules/finance/shared/lib/delete-query-keys"
import {
  signedStatementLineAmount,
  statementLineDefaultDecision,
  statementLineGroups,
} from "@/src/modules/finance/shared/lib/statement-import"
import type {
  FinanceStatementImport,
  FinanceStatementImportLine,
  FinanceStatementLineDecision,
} from "@/src/modules/finance/shared/types/entities"
import {
  fromStatementImportExtra,
  StatementMovementRow,
} from "@/src/modules/finance/transactions"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/src/shared/components/ui/alert"
import { Button } from "@/src/shared/components/ui/button"
import { Checkbox } from "@/src/shared/components/ui/checkbox"
import { Spinner } from "@/src/shared/components/ui/spinner"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useBackTo } from "@/src/shared/hooks/use-back-to"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"
import { appToast } from "@/src/shared/lib/app-toast"
import { afterEntityDeleted } from "@/src/shared/lib/after-entity-deleted"
import { CheckCircleIcon, FileWarningIcon, XIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { useState } from "react"

type StatementImportScreenProps = {
  importId: string
}

export function StatementImportScreen({
  importId,
}: StatementImportScreenProps) {
  return (
    <FinanceGate>
      <StatementImportScreenBody importId={importId} />
    </FinanceGate>
  )
}

function lineDisplay(
  display: FinanceMoneyDisplay,
  line: { amount: string; type: "DEBIT" | "CREDIT"; currency: string }
): string {
  return formatFinanceMoney(signedStatementLineAmount(line), {
    ...display,
    currency: line.currency,
    leadingSign: true,
  })
}

function Group({
  title,
  description,
  emptyLabel,
  children,
}: {
  title: string
  description: string
  emptyLabel: string
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-2">
      <div className="flex min-w-0 flex-col gap-0.5 px-1">
        <h2 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {title}
        </h2>
        {description ? (
          <p className="text-xs text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {children ?? (
        <p className="rounded-2xl border border-dashed border-border p-4 text-sm text-muted-foreground">
          {emptyLabel}
        </p>
      )}
    </section>
  )
}

function StatementHeaderCard({
  statement,
  display,
}: {
  statement: FinanceStatementImport
  display: FinanceMoneyDisplay
}) {
  const money = { ...display, currency: statement.header.currency }
  const period =
    statement.header.periodStart && statement.header.periodEnd
      ? `${formatCalendarDate(statement.header.periodStart, display.locale)} — ${formatCalendarDate(
          statement.header.periodEnd,
          display.locale
        )}`
      : "Periodo no leído"
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <p className="text-sm text-muted-foreground">{statement.target.name}</p>
      <p className="font-semibold">{period}</p>
      <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
        <div>
          <p className="text-muted-foreground">Saldo anterior</p>
          <p className="tabular-nums">
            {formatFinanceMoney(statement.header.previousBalance, money)}
          </p>
        </div>
        <div>
          <p className="text-muted-foreground">Saldo al corte</p>
          <p className="tabular-nums">
            {formatFinanceMoney(statement.header.closingBalance, money)}
          </p>
        </div>
        <div>
          <p className="text-muted-foreground">Pago mínimo</p>
          <p className="tabular-nums">
            {formatFinanceMoney(statement.header.minimumPayment, money)}
          </p>
        </div>
        <div>
          <p className="text-muted-foreground">Fecha límite</p>
          <p>
            {statement.header.dueDate
              ? formatCalendarDate(statement.header.dueDate, display.locale)
              : "—"}
          </p>
        </div>
      </div>
    </div>
  )
}

function StatementImportScreenBody({ importId }: StatementImportScreenProps) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { isEnabled, config, formatLocale } = useFinanceEnabled()
  const query = useStatementImport(isEnabled, importId)
  const updateLine = useUpdateStatementLine(importId)
  const apply = useApplyStatementImport(importId)
  const discard = useDiscardStatementImport(importId)
  const [adjust, setAdjust] = useState(false)

  const statement = query.data ?? null
  const display: FinanceMoneyDisplay = {
    currency: config.baseCurrency,
    showCents: config.display.showCents,
    compactNumbers: config.display.compactNumbers,
    locale: formatLocale,
  }

  const handleBack = useBackTo(APP_ROUTES.app.financeProducts)

  usePageHeader(
    {
      variant: "secondary",
      title: "Estado de cuenta",
      onBack: handleBack,
    },
    [router]
  )

  async function onToggle(
    line: FinanceStatementImportLine,
    isChecked: boolean
  ) {
    const fallback: FinanceStatementLineDecision =
      statementLineDefaultDecision(line)
    try {
      await updateLine.mutateAsync({
        lineId: line.id,
        decision: isChecked ? fallback : "IGNORE",
      })
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  async function onApply() {
    try {
      await apply.mutateAsync(adjust)
      appToast.success({ text1: "Estado de cuenta aplicado" })
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  async function onDiscard() {
    try {
      await discard.mutateAsync()
      await afterEntityDeleted({
        queryClient,
        replace: (href) => router.replace(href),
        detailKeys: [statementImportQueryKey(importId)],
        listKeys: STATEMENT_IMPORT_LIST_QUERY_KEYS,
        href: APP_ROUTES.app.financeProducts,
      })
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  if (query.isPending && !statement) {
    return (
      <div className="flex items-center justify-center py-8">
        <Spinner className="size-6" />
      </div>
    )
  }

  if (!statement) {
    return (
      <MissingRecord
        icon={FileWarningIcon}
        title="No encontramos este estado de cuenta"
        description="Puede que se haya descartado."
        backHref={APP_ROUTES.app.financeProducts}
        backLabel="Volver a Productos"
      />
    )
  }

  if (statement.status === "PARSING") {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center">
        <p className="font-semibold">Leyendo el PDF</p>
        <p className="text-sm text-muted-foreground">
          Estamos extrayendo el periodo y los movimientos.
        </p>
      </div>
    )
  }

  if (statement.status === "FAILED") {
    return (
      <div className="flex flex-col gap-4">
        <Alert variant="destructive">
          <FileWarningIcon />
          <AlertTitle>No pudimos leer el estado de cuenta</AlertTitle>
          <AlertDescription>
            {translateFinanceError(
              400,
              statement.failureReason ?? "",
              statement.error ?? undefined
            )}
          </AlertDescription>
        </Alert>
        <StatementImportButton
          cardId={
            statement.target.kind === "CARD" ? statement.target.id : undefined
          }
          accountId={
            statement.target.kind === "ACCOUNT"
              ? statement.target.id
              : undefined
          }
          label="Subir otra vez"
          className="w-full"
        />
      </div>
    )
  }

  const { matched, missing } = statementLineGroups(statement.lines)
  const applied = statement.status === "APPLIED"

  return (
    <div className="flex flex-col gap-5">
      {applied ? (
        <Alert>
          <CheckCircleIcon />
          <AlertTitle>Estado de cuenta aplicado</AlertTitle>
          <AlertDescription>
            {statement.counts.lines} movimientos revisados.
          </AlertDescription>
        </Alert>
      ) : null}
      <StatementHeaderCard statement={statement} display={display} />

      {!applied && statement.difference !== null ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4">
          <div>
            <p className="text-sm text-muted-foreground">Diferencia de saldo</p>
            <p className="text-xl font-semibold tabular-nums">
              {formatFinanceMoney(statement.difference, display)}
            </p>
          </div>
          {statement.adjustment ? (
            <label className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={adjust}
                onCheckedChange={(value) => setAdjust(value === true)}
              />
              Ajustar la diferencia exacta
            </label>
          ) : (
            <p className="text-sm text-muted-foreground">
              La diferencia ya es cero.
            </p>
          )}
        </div>
      ) : null}

      <Group
        title="Coinciden"
        description="Ya están registrados en la app."
        emptyLabel="Ninguno."
      >
        {matched.length === 0 ? null : (
          <div className="rounded-2xl border border-border bg-card">
            {matched.map((line) => (
              <Item
                key={line.id}
                variant="plain"
                className="border-b border-border/60"
              >
                <ItemContent>
                  <ItemTitle>{line.description}</ItemTitle>
                  <ItemDescription className="truncate text-xs">
                    {formatCalendarDate(line.date, display.locale)}
                  </ItemDescription>
                </ItemContent>
                <ItemActions>
                  <span className="text-sm font-semibold tabular-nums">
                    {lineDisplay(display, line)}
                  </span>
                  {applied ? null : (
                    <Checkbox
                      checked={line.decision === "MATCH"}
                      onCheckedChange={(value) =>
                        void onToggle(line, value === true)
                      }
                      aria-label={`Mantener ${line.description}`}
                    />
                  )}
                </ItemActions>
              </Item>
            ))}
          </div>
        )}
      </Group>

      <Group
        title="Faltan en la app"
        description="Se crearán al aplicar. Desmarca lo que no quieras."
        emptyLabel="Nada por crear."
      >
        {missing.length === 0 ? null : (
          <div className="rounded-2xl border border-border bg-card">
            {missing.map((line) => (
              <Item
                key={line.id}
                variant="plain"
                className="border-b border-border/60"
              >
                <ItemContent>
                  <ItemTitle>{line.description}</ItemTitle>
                  <ItemDescription className="truncate text-xs">
                    {[
                      formatCalendarDate(line.date, display.locale),
                      line.categoryName,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </ItemDescription>
                </ItemContent>
                <ItemActions>
                  <span className="text-sm font-semibold tabular-nums">
                    {lineDisplay(display, line)}
                  </span>
                  {applied ? null : (
                    <Checkbox
                      checked={line.decision === "CREATE"}
                      onCheckedChange={(value) =>
                        void onToggle(line, value === true)
                      }
                      aria-label={`Crear ${line.description}`}
                    />
                  )}
                </ItemActions>
              </Item>
            ))}
          </div>
        )}
      </Group>

      <Group
        title="Sobran en la app"
        description="Están registrados en el ciclo y no aparecen en el PDF. Revísalos aparte."
        emptyLabel="Nada de más."
      >
        {statement.extra.length === 0 ? null : (
          <div className="rounded-2xl border border-border bg-card">
            {statement.extra.map((movement, index) => (
              <StatementMovementRow
                key={movement.id}
                movement={fromStatementImportExtra(movement)}
                display={display}
                isLast={index === statement.extra.length - 1}
              />
            ))}
          </div>
        )}
      </Group>

      {applied ? null : (
        <div className="flex flex-col gap-2">
          <Button
            className="w-full"
            disabled={apply.isPending}
            onClick={() => void onApply()}
          >
            <CheckCircleIcon className="size-4 shrink-0" />
            Aplicar estado de cuenta
          </Button>
          <Button
            variant="ghost"
            className="w-full"
            disabled={discard.isPending}
            onClick={() => void onDiscard()}
          >
            <XIcon className="size-4 shrink-0" />
            Descartar
          </Button>
        </div>
      )}

      {query.error ? (
        <ErrorState
          message={financeLoadErrorMessage(query.error)}
          onRetry={() => void query.refetch()}
          isRetrying={query.isFetching}
        />
      ) : null}
    </div>
  )
}
