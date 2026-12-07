"use client"

import { AccountProductRow } from "@/src/modules/finance/shared/components/product-rows/account-product-row"
import { CardProductRow } from "@/src/modules/finance/shared/components/product-rows/card-product-row"
import { InstitutionWalletCard } from "@/src/modules/finance/products/components/institution-wallet-card"
import {
  buildCashCardFromAccount,
  buildInstitutionCardFromCatalog,
} from "@/src/modules/finance/products/lib/institution-card"
import { buildDestinationPickerGroups } from "@/src/modules/finance/shared/lib/accounts/destination-picker"
import { encodeLedgerTarget } from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceCard,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities.types"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { Button } from "@/src/shared/components/ui/button"
import {
  Item,
  ItemContent,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/src/shared/components/ui/tabs"
import {
  CreditCardIcon,
  ChevronLeftIcon,
  WalletIcon,
  XIcon,
} from "lucide-react"
import { useTabsBehavior } from "@/src/shared/hooks/use-tabs-behavior"
import { useEffect, useMemo, useState } from "react"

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
            <Item
              render={<button type="button" onClick={() => choose("")} />}
              className="gap-3 bg-card px-3 py-3"
            >
              <ItemMedia className="text-muted-foreground">
                <WalletIcon className="size-4" aria-hidden />
              </ItemMedia>
              <ItemContent className="min-w-0">
                <ItemTitle className="w-full">{noneLabel}</ItemTitle>
              </ItemContent>
            </Item>
          ) : null}
          {selected?.kind === "institution" ? (
            <Tabs {...tabsBehavior}>
              <TabsList className="h-auto w-full rounded-2xl p-1">
                <TabsTrigger value="accounts" className="rounded-xl px-3 py-2">
                  Cuentas
                </TabsTrigger>
                {accountsOnly ? null : (
                  <TabsTrigger value="cards" className="rounded-xl px-3 py-2">
                    Tarjetas
                  </TabsTrigger>
                )}
              </TabsList>
              <TabsContent value="accounts" className="flex flex-col gap-2">
                {selected.accounts.length === 0 ? (
                  <Empty className="py-6">
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <WalletIcon />
                      </EmptyMedia>
                      <EmptyTitle>Sin cuentas</EmptyTitle>
                      <EmptyDescription>
                        Esta institución no tiene cuentas.
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                ) : (
                  selected.accounts.map((account) => {
                    const target = encodeLedgerTarget("account", account.id)
                    return (
                      <AccountProductRow
                        key={account.id}
                        account={account}
                        display={display}
                        disabled={target === excludeTarget}
                        onPress={() => choose(target)}
                      />
                    )
                  })
                )}
              </TabsContent>
              {accountsOnly ? null : (
                <TabsContent value="cards" className="flex flex-col gap-2">
                  {selected.cards.length === 0 ? (
                    <Empty className="py-6">
                      <EmptyHeader>
                        <EmptyMedia variant="icon">
                          <CreditCardIcon />
                        </EmptyMedia>
                        <EmptyTitle>Sin tarjetas</EmptyTitle>
                        <EmptyDescription>
                          Esta institución no tiene tarjetas.
                        </EmptyDescription>
                      </EmptyHeader>
                    </Empty>
                  ) : (
                    selected.cards.map((card) => {
                      const target = encodeLedgerTarget("card", card.id)
                      return (
                        <CardProductRow
                          key={card.id}
                          card={card}
                          accounts={accounts}
                          display={display}
                          disabled={target === excludeTarget}
                          onPress={() => choose(target)}
                        />
                      )
                    })
                  )}
                </TabsContent>
              )}
            </Tabs>
          ) : selectableGroups.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {accountsOnly
                ? "Crea una cuenta para poder elegirla."
                : "Crea una cuenta o una tarjeta antes de registrar un movimiento."}
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {selectableGroups.map((group) =>
                group.kind === "cash" ? (
                  <InstitutionWalletCard
                    key={`cash:${group.id}`}
                    card={buildCashCardFromAccount(group.account)}
                    variant="compact"
                    detail="none"
                    disabled={
                      encodeLedgerTarget("account", group.account.id) ===
                      excludeTarget
                    }
                    onPress={() =>
                      choose(encodeLedgerTarget("account", group.account.id))
                    }
                  />
                ) : (
                  <InstitutionWalletCard
                    key={`institution:${group.id}`}
                    card={buildInstitutionCardFromCatalog({
                      institution: group.institution,
                      counts: accountsOnly
                        ? { accounts: group.accounts.length }
                        : {
                            accounts: group.accounts.length,
                            cards: group.cards.length,
                          },
                    })}
                    variant="compact"
                    detail="counts"
                    onPress={() => {
                      setTab("accounts")
                      setInstitutionId(group.id)
                    }}
                  />
                )
              )}
            </div>
          )}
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
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
