"use client"

import { XIcon } from "lucide-react"
import { useEffect, useRef } from "react"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceCategory } from "@/src/modules/finance/shared/types/entities.types"
import { TransactionSearchResults } from "@/src/modules/finance/transactions/components/transactions-list/transaction-search/transaction-search-results"
import { useSearchPanel } from "@/src/modules/finance/transactions/components/transactions-list/use-search-panel"
import type { TransactionRowActions } from "@/src/modules/finance/transactions/hooks/row-actions/use-transaction-row-actions"
import {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
} from "@/src/shared/components/ui/command"
import {
  InputGroupAddon,
  InputGroupButton,
} from "@/src/shared/components/ui/input-group"

type TransactionSearchCommandProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  enabled: boolean
  display: FinanceMoneyDisplay
  categories: readonly FinanceCategory[]
  rowActions: TransactionRowActions
  onSelect: (id: string) => void
  /** La navegación al detalle cierra la paleta por URL; no hace falta cerrarla antes. */
  closeOnSelect?: boolean
}

export function TransactionSearchCommand({
  open,
  onOpenChange,
  enabled,
  display,
  categories,
  rowActions,
  onSelect,
  closeOnSelect = true,
}: TransactionSearchCommandProps) {
  const panel = useSearchPanel({ enabled, open })
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) {
      return
    }
    const timer = window.setTimeout(() => inputRef.current?.focus(), 0)
    return () => window.clearTimeout(timer)
  }, [open])

  function choose(id: string) {
    onSelect(id)
    if (closeOnSelect) {
      onOpenChange(false)
    }
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Buscar movimientos"
      description="Encuentra un movimiento por comercio o descripción."
      className="max-sm:top-1/2 max-sm:-translate-y-1/2 sm:max-w-xl"
    >
      <Command shouldFilter={false} loop label="Buscar movimientos">
        <CommandInput
          ref={inputRef}
          autoFocus
          value={panel.search}
          onValueChange={panel.setSearch}
          placeholder="Buscar comercio o descripción"
          aria-label="Buscar movimientos"
          autoComplete="off"
          aria-controls={panel.listId}
          trailing={
            panel.search ? (
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  aria-label="Limpiar búsqueda"
                  onClick={panel.clearSearch}
                >
                  <XIcon aria-hidden />
                </InputGroupButton>
              </InputGroupAddon>
            ) : null
          }
        />
        <CommandList
          id={panel.listId}
          aria-label="Resultados de búsqueda"
          className="max-h-[min(60vh,24rem)] p-1"
        >
          <TransactionSearchResults
            panel={panel}
            categories={categories}
            display={display}
            rowActions={rowActions}
            onSelect={choose}
          />
        </CommandList>
      </Command>
    </CommandDialog>
  )
}
