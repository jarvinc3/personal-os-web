"use client"

import { MerchantCard } from "@/src/modules/finance/merchants/components/merchant-card"
import { MerchantMergeDialog } from "@/src/modules/finance/merchants/components/merchant-merge-dialog"
import type { MerchantMergeState } from "@/src/modules/finance/merchants/hooks/use-merchant-merge"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money"
import type {
  FinanceCategory,
  FinanceMerchant,
  FinanceMerchantDuplicate,
} from "@/src/modules/finance/shared/types/entities"
import { InfiniteListSentinel } from "@/src/shared/components/feedback/infinite-list-sentinel"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import { Field, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"
import { SheetHelpAction } from "@/src/modules/help"
import { SearchIcon, XIcon } from "lucide-react"

type MerchantMergeSheetProps = {
  merchant: FinanceMerchant
  duplicates: readonly FinanceMerchantDuplicate[]
  categories: readonly FinanceCategory[]
  display: FinanceMoneyDisplay
  merge: MerchantMergeState
}

/** Merge sheet of a merchant: suggested and searched candidates, confirmation. */
export function MerchantMergeSheet({
  merchant,
  duplicates,
  categories,
  display,
  merge,
}: MerchantMergeSheetProps) {
  return (
    <>
      <Drawer open={merge.open} onOpenChange={merge.onOpenChange}>
        <DrawerContent>
          <SheetHeader
            title="Unir comercio"
            description="Los movimientos del comercio abierto pasan al que elijas."
            pending={merge.pending}
            actions={
              <SheetHelpAction sheetKey={FINANCE_SHEET_KEYS.merchantMerge} />
            }
          />
          <SheetBody pending={merge.pending}>
            {duplicates.length > 0 ? (
              <div className="flex flex-col gap-2">
                <p className="px-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Sugeridos
                </p>
                <div className="rounded-2xl border border-border bg-card">
                  {duplicates.map((candidate) => (
                    <MerchantCard
                      key={candidate.id}
                      merchant={candidate}
                      display={display}
                      variant="compact"
                      duplicate
                      selected={merge.target?.id === candidate.id}
                      onPress={() =>
                        merge.onSelect({
                          id: candidate.id,
                          name: candidate.name,
                        })
                      }
                    />
                  ))}
                </div>
              </div>
            ) : null}

            <Field className="gap-0.5">
              <FieldLabel
                htmlFor="merchant-merge-search"
                className="pl-2 text-sm text-muted-foreground"
              >
                Buscar
              </FieldLabel>
              <InputGroup className="h-10 overflow-hidden px-1">
                <InputGroupAddon align="inline-start">
                  <SearchIcon className="text-muted-foreground" />
                </InputGroupAddon>
                <InputGroupInput
                  id="merchant-merge-search"
                  value={merge.search}
                  onChange={(event) => merge.onSearchChange(event.target.value)}
                  placeholder="Netflix, Uber…"
                />
              </InputGroup>
            </Field>
            <div className="rounded-2xl border border-border bg-card">
              {merge.candidates.map((candidate) => (
                <MerchantCard
                  key={candidate.id}
                  merchant={candidate}
                  category={
                    categories.find(
                      (category) => category.id === candidate.categoryId
                    ) ?? null
                  }
                  display={display}
                  variant="compact"
                  selected={merge.target?.id === candidate.id}
                  onPress={() =>
                    merge.onSelect({ id: candidate.id, name: candidate.name })
                  }
                />
              ))}
            </div>
            <InfiniteListSentinel
              hasNextPage={merge.hasNextPage}
              isFetchingNextPage={merge.isFetchingNextPage}
              onLoadMore={merge.onLoadMore}
            />
          </SheetBody>
          {!merge.pending ? (
            <DrawerFooter className={SHEET_FOOTER_CLASS}>
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => merge.onOpenChange(false)}
              >
                <XIcon className="size-4 shrink-0" aria-hidden="true" />
                Cancelar
              </Button>
            </DrawerFooter>
          ) : null}
        </DrawerContent>
      </Drawer>

      <MerchantMergeDialog merchant={merchant} merge={merge} />
    </>
  )
}
