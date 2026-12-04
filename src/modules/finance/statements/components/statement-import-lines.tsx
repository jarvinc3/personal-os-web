"use client"

import { StatementImportGroup } from "@/src/modules/finance/statements/components/statement-import-group"
import { statementLineDisplay } from "@/src/modules/finance/statements/lib/statement-line-display"
import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger-form"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money"
import { statementLineGroups } from "@/src/modules/finance/shared/lib/statement-import"
import type {
  FinanceStatementImport,
  FinanceStatementImportLine,
} from "@/src/modules/finance/shared/types/entities"
import {
  fromStatementImportExtra,
  StatementMovementRow,
} from "@/src/modules/finance/transactions"
import { Checkbox } from "@/src/shared/components/ui/checkbox"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/src/shared/components/ui/item"

type StatementImportLinesProps = {
  statement: FinanceStatementImport
  display: FinanceMoneyDisplay
  applied: boolean
  onToggle: (
    line: FinanceStatementImportLine,
    isChecked: boolean
  ) => void | Promise<void>
}

/** The three reviewed groups of the statement: matched, missing and extra. */
export function StatementImportLines({
  statement,
  display,
  applied,
  onToggle,
}: StatementImportLinesProps) {
  const { matched, missing } = statementLineGroups(statement.lines)

  return (
    <>
      <StatementImportGroup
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
                    {statementLineDisplay(display, line)}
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
      </StatementImportGroup>

      <StatementImportGroup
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
                    {statementLineDisplay(display, line)}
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
      </StatementImportGroup>

      <StatementImportGroup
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
      </StatementImportGroup>
    </>
  )
}
