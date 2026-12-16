"use client"

import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { SearchIcon } from "lucide-react"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceCategory } from "@/src/modules/finance/shared/types/entities.types"
import type { TransactionRowActions } from "@/src/modules/finance/transactions/hooks/row-actions/use-transaction-row-actions"
import { searchPresence } from "@/src/modules/finance/transactions/components/transactions-list/search-presence"
import { TransactionSearchResults } from "@/src/modules/finance/transactions/components/transactions-list/transaction-search-results"
import { useSearchPanel } from "@/src/modules/finance/transactions/components/transactions-list/use-search-panel"
import { Input } from "@/src/shared/components/ui/input"
import { cn } from "@/src/shared/lib/utils"

type FinanceTransactionSearchProps = {
  enabled: boolean
  display: FinanceMoneyDisplay
  categories: FinanceCategory[]
  rowActions: TransactionRowActions
  onSelect: (id: string) => void
}

export function FinanceTransactionSearch({
  enabled,
  display,
  categories,
  rowActions,
  onSelect,
}: FinanceTransactionSearchProps) {
  const panel = useSearchPanel({ enabled })
  const reduceMotion = useReducedMotion() === true

  return (
    <>
      <AnimatePresence>
        {panel.showPanel ? (
          <motion.button
            key="search-backdrop"
            type="button"
            aria-label="Cerrar búsqueda"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={searchPresence(reduceMotion)}
            className="fixed inset-0 z-40 bg-background/50 backdrop-blur-sm"
            onClick={panel.close}
          />
        ) : null}
      </AnimatePresence>
      <div className="relative z-50 mx-2 md:mx-0">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-4 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Buscar comercio o descripción…"
          value={panel.search}
          onChange={(event) => panel.setSearch(event.target.value)}
          onFocus={panel.reopen}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              panel.close()
              event.currentTarget.blur()
            }
          }}
          autoComplete="on"
          role="combobox"
          aria-expanded={panel.showPanel}
          aria-controls={panel.listId}
          aria-autocomplete="list"
          className={cn(
            "relative z-10 pr-5 pl-9",
            panel.showPanel && "rounded-t-2xl rounded-b-none"
          )}
        />
        <TransactionSearchResults
          panel={panel}
          categories={categories}
          display={display}
          rowActions={rowActions}
          onSelect={onSelect}
        />
      </div>
    </>
  )
}
