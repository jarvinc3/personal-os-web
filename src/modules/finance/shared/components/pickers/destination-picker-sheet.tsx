"use client"

import { useEffect, useMemo, useState, type ReactNode } from "react"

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
  /**
   * El padre puede reemplazar este picker por otro al elegir (por ejemplo
   * origen -> destino); en ese caso no debe disparar un cierre obsoleto.
   */
  closeOnSelect?: boolean
  /** Reinicia el drill-down cuando el padre reutiliza el mismo drawer. */
  resetKey?: string | null
  /** Encabezado del paso; sin él se conserva el título genérico. */
  title?: string
  description?: ReactNode
}

function destinationPickerHeader({
  title,
  description,
  institutionName,
}: {
  title: string | undefined
  description: ReactNode
  institutionName: string | null
}): { title: string; description: ReactNode } {
  if (!institutionName) {
    return {
      title: title ?? "Seleccionar institución",
      description,
    }
  }
  if (title) {
    return { title, description: institutionName }
  }
  return { title: institutionName, description }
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
  closeOnSelect = true,
  resetKey = null,
  title,
  description,
}: DestinationPickerSheetProps) {
  const [institutionId, setInstitutionId] = useState<string | null>(null)
  const [tab, setTab] = useState("accounts")
  const effectiveTab = accountsOnly ? "accounts" : tab
  const tabsBehavior = useTabsBehavior({
    value: effectiveTab,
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
      // another picker that was open, or when the parent reuses the drawer.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setInstitutionId(null)
      setTab("accounts")
    }
  }, [open, resetKey])

  function choose(destination: string) {
    if (excludeTarget && destination === excludeTarget) {
      return
    }
    onSelect(destination)
    if (closeOnSelect) {
      onOpenChange(false)
    }
  }

  function goBack() {
    setInstitutionId(null)
    setTab("accounts")
  }

  const institutionName =
    selected?.kind === "institution" ? selected.name : null
  const header = destinationPickerHeader({
    title,
    description,
    institutionName,
  })

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader title={header.title} description={header.description} />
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
        <PickerCancelFooter
          onCancel={() => onOpenChange(false)}
          onBack={selected ? goBack : undefined}
        />
      </DrawerContent>
    </Drawer>
  )
}
