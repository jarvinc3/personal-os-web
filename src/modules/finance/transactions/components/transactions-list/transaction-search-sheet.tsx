"use client"

import { SearchIcon, XIcon } from "lucide-react"
import { useEffect, useRef } from "react"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceCategory } from "@/src/modules/finance/shared/types/entities.types"
import { TransactionSearchResults } from "@/src/modules/finance/transactions/components/transactions-list/transaction-search-results"
import { useSearchPanel } from "@/src/modules/finance/transactions/components/transactions-list/use-search-panel"
import type { TransactionRowActions } from "@/src/modules/finance/transactions/hooks/row-actions/use-transaction-row-actions"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { Drawer, DrawerContent } from "@/src/shared/components/ui/drawer"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"

type TransactionSearchSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  enabled: boolean
  display: FinanceMoneyDisplay
  categories: readonly FinanceCategory[]
  rowActions: TransactionRowActions
  onSelect: (id: string) => void
}

export function TransactionSearchSheet({
  open,
  onOpenChange,
  enabled,
  display,
  categories,
  rowActions,
  onSelect,
}: TransactionSearchSheetProps) {
  const panel = useSearchPanel({ enabled, open })
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) {
      return
    }
    const timer = window.setTimeout(() => inputRef.current?.focus(), 0)
    return () => window.clearTimeout(timer)
  }, [open])

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader
          title="Buscar movimientos"
          description="Encuentra un movimiento por comercio o descripción."
          onClose={() => onOpenChange(false)}
        />
        <SheetBody className="gap-3">
          <InputGroup className="h-11 shrink-0 overflow-hidden px-1">
            <InputGroupAddon align="inline-start">
              <SearchIcon className="text-muted-foreground" aria-hidden />
            </InputGroupAddon>
            <InputGroupInput
              ref={inputRef}
              type="search"
              autoFocus
              value={panel.search}
              onChange={(event) => panel.setSearch(event.target.value)}
              placeholder="Buscar comercio o descripción"
              aria-label="Buscar movimientos"
              aria-controls={panel.listId}
              autoComplete="off"
            />
            {panel.search ? (
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  aria-label="Limpiar búsqueda"
                  onClick={panel.clearSearch}
                >
                  <XIcon aria-hidden />
                </InputGroupButton>
              </InputGroupAddon>
            ) : null}
          </InputGroup>
          <TransactionSearchResults
            panel={panel}
            categories={categories}
            display={display}
            rowActions={rowActions}
            onSelect={onSelect}
          />
        </SheetBody>
      </DrawerContent>
    </Drawer>
  )
}
