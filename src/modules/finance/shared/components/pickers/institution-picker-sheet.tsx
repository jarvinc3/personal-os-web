"use client"

import { InstitutionWalletCard } from "@/src/modules/finance/products/components/institution-wallet-card"
import {
  buildInstitutionCardFromCatalog,
  buildPlainInstitutionCard,
} from "@/src/modules/finance/products/lib/institution-card"
import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import { selectableBankInstitutions } from "@/src/modules/finance/shared/lib/instruments/cash"
import type { FinanceInstitution } from "@/src/modules/finance/shared/types/entities.types"
import {
  EMPTY_COMPACT_CLASS_NAME,
  Empty,
  EmptyHeader,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { PlusIcon, XIcon } from "lucide-react"

const CATALOG_NONE_ACCENT = "var(--primary)"

type InstitutionPickerSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  institutions: FinanceInstitution[]
  value: string
  onSelect: (institutionId: string) => void
  /** Fila para "sin institución" del catálogo, p. ej. un prestamista externo. */
  noneLabel?: string
  /** Abre el alta de una institución desde el mismo selector. */
  onCreate?: () => void
  createLabel?: string
}

export function InstitutionPickerSheet({
  open,
  onOpenChange,
  institutions,
  value,
  onSelect,
  noneLabel,
  onCreate,
  createLabel = "Nueva institución",
}: InstitutionPickerSheetProps) {
  function choose(institutionId: string) {
    onSelect(institutionId)
    onOpenChange(false)
  }

  const selectable = selectableBankInstitutions(institutions)

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader title="Institución" />
        <SheetBody>
          <div className="flex flex-col gap-2">
            {noneLabel ? (
              <InstitutionWalletCard
                card={buildPlainInstitutionCard({
                  name: noneLabel,
                  color: CATALOG_NONE_ACCENT,
                })}
                variant="compact"
                detail="none"
                selected={value === CATALOG_NONE}
                onPress={() => choose(CATALOG_NONE)}
              />
            ) : null}
            {selectable.length === 0 ? (
              <Empty className={EMPTY_COMPACT_CLASS_NAME}>
                <EmptyHeader>
                  <EmptyTitle>No hay instituciones en el catálogo</EmptyTitle>
                </EmptyHeader>
              </Empty>
            ) : (
              selectable.map((institution) => (
                <InstitutionWalletCard
                  key={institution.id}
                  card={buildInstitutionCardFromCatalog({ institution })}
                  variant="compact"
                  detail="none"
                  selected={value === institution.id}
                  onPress={() => choose(institution.id)}
                />
              ))
            )}
          </div>
        </SheetBody>
        <DrawerFooter className={SHEET_FOOTER_CLASS}>
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={() => onOpenChange(false)}
          >
            <XIcon className="size-4 shrink-0" aria-hidden="true" />
            Cancelar
          </Button>
          {onCreate ? (
            <Button type="button" className="flex-1" onClick={onCreate}>
              <PlusIcon className="size-4 shrink-0" aria-hidden="true" />
              {createLabel}
            </Button>
          ) : null}
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
