"use client"

import { SearchIcon } from "lucide-react"
import { useEffect, useState } from "react"

import { ImportReviewOriginalResults } from "@/src/modules/finance/imports-review/components/import-review-original-results"
import { useImportReviewOriginals } from "@/src/modules/finance/imports-review/hooks/use-import-review-originals"
import { PickerCancelFooter } from "@/src/modules/finance/shared/components/pickers/picker-cancel-footer"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceCategory,
  FinanceTransaction,
  ImportReviewCandidate,
} from "@/src/modules/finance/shared/types/entities.types"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { Drawer, DrawerContent } from "@/src/shared/components/ui/drawer"
import { Field } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"

type ImportReviewOriginalSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  candidate: ImportReviewCandidate
  categories: readonly FinanceCategory[]
  display: FinanceMoneyDisplay
  onSelect: (transaction: FinanceTransaction) => void
}

/**
 * Selector del gasto confirmado al que pertenece un reverso. La búsqueda va al
 * API y el filtro de moneda y monto replica lo que el back exige para enlazar.
 */
export function ImportReviewOriginalSheet({
  open,
  onOpenChange,
  candidate,
  categories,
  display,
  onSelect,
}: ImportReviewOriginalSheetProps) {
  const [search, setSearch] = useState("")
  const originals = useImportReviewOriginals({
    enabled: open,
    search,
    candidate,
  })

  useEffect(() => {
    if (!open) {
      // La hoja puede cerrarse por ruta sin pasar por el handler local.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSearch("")
    }
  }, [open])

  function choose(transaction: FinanceTransaction) {
    onSelect(transaction)
    onOpenChange(false)
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader title="Movimiento original" />
        <SheetBody>
          <Field className="gap-0.5">
            <InputGroup className="h-10 min-h-10 overflow-hidden px-1">
              <InputGroupAddon align="inline-start">
                <SearchIcon className="text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupInput
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar comercio o descripción"
                aria-label="Buscar movimiento original"
                autoComplete="off"
              />
            </InputGroup>
          </Field>

          <ImportReviewOriginalResults
            categories={categories}
            display={display}
            query={originals}
            onSelect={choose}
          />
        </SheetBody>
        <PickerCancelFooter onCancel={() => onOpenChange(false)} />
      </DrawerContent>
    </Drawer>
  )
}
