"use client"

import { ChevronLeftIcon } from "lucide-react"
import { useEffect, useMemo, useState } from "react"

import { DestinationPickerDrilldown } from "@/src/modules/finance/shared/components/pickers/destination-picker-drilldown"
import { DestinationPickerGroups } from "@/src/modules/finance/shared/components/pickers/destination-picker-groups"
import { DestinationPickerNoneRow } from "@/src/modules/finance/shared/components/pickers/destination-picker-none-row"
import { PickerCancelFooter } from "@/src/modules/finance/shared/components/pickers/picker-cancel-footer"
import { buildDestinationPickerGroups } from "@/src/modules/finance/shared/lib/accounts/destination-picker"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceCard,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities.types"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { Button } from "@/src/shared/components/ui/button"
import { Drawer, DrawerContent } from "@/src/shared/components/ui/drawer"
import { useTabsBehavior } from "@/src/shared/hooks/use-tabs-behavior"

type DestinationPickerSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  institutions: FinanceInstitution[]
  accounts: FinanceAccount[]
  cards: FinanceCard[]
  display: FinanceMoneyDisplay
  onSelect: (destination: string) => void
  /** Ledger target already used on the other side of a transfer. */
  excludeTarget?: string | null
  /** A transfer origin is always an account, never a card. */
  accountsOnly?: boolean
  /** Fila para dejar la elección sin cuenta. */
  noneLabel?: string
}

export function DestinationPickerSheet({
  open,
  onOpenChange,
  institutions,
  accounts,
  cards,
  display,
  onSelect,
  excludeTarget = null,
  accountsOnly = false,
  noneLabel,
}: DestinationPickerSheetProps) {
  const [institutionId, setInstitutionId] = useState<string | null>(null)
  const [tab, setTab] = useState("accounts")
  const tabsBehavior = useTabsBehavior({
    value: tab,
    onValueChange: (next) => {
      if (typeof next === "string") {
        setTab(next)
      }
    },
    persist: false,
  })
  const groups = useMemo(
    () => buildDestinationPickerGroups({ institutions, accounts, cards }),
    [institutions, accounts, cards]
  )
  const selectableGroups = accountsOnly
    ? groups.filter(
        (group) => group.kind === "cash" || group.accounts.length > 0
      )
    : groups
  const selected = selectableGroups.find(
    (group) => group.kind === "institution" && group.id === institutionId
  )

  useEffect(() => {
    if (open) {
      // Reset the drill-down when the sheet opens, including when it replaces
      // another picker that was open.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setInstitutionId(null)
      setTab("accounts")
    }
  }, [open])

  function choose(destination: string) {
    if (excludeTarget && destination === excludeTarget) {
      return
    }
    onSelect(destination)
    onOpenChange(false)
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader
          title={
            selected?.kind === "institution"
              ? selected.name
              : accountsOnly
                ? "Cuenta"
                : "Cuenta o tarjeta"
          }
          startAction={
            selected ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setInstitutionId(null)
                  setTab("accounts")
                }}
              >
                <ChevronLeftIcon />
                Atrás
              </Button>
            ) : null
          }
        />
        <SheetBody>
          {noneLabel && !selected ? (
            <DestinationPickerNoneRow label={noneLabel} onChoose={choose} />
          ) : null}
          {selected?.kind === "institution" ? (
            <DestinationPickerDrilldown
              group={selected}
              accounts={accounts}
              display={display}
              excludeTarget={excludeTarget}
              accountsOnly={accountsOnly}
              tabs={tabsBehavior}
              onChoose={choose}
            />
          ) : selectableGroups.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {accountsOnly
                ? "Crea una cuenta para poder elegirla."
                : "Crea una cuenta o una tarjeta antes de registrar un movimiento."}
            </p>
          ) : (
            <DestinationPickerGroups
              groups={selectableGroups}
              accountsOnly={accountsOnly}
              excludeTarget={excludeTarget}
              onChoose={choose}
              onDrillInto={(next) => {
                setTab("accounts")
                setInstitutionId(next)
              }}
            />
          )}
        </SheetBody>
        <PickerCancelFooter onCancel={() => onOpenChange(false)} />
      </DrawerContent>
    </Drawer>
  )
}
