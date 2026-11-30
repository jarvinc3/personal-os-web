"use client"

import {
  CurrencyFlag,
  CurrencyTriggerLabel,
} from "@/src/modules/finance/shared/components/currency-flag"
import { useCurrencies } from "@/src/modules/finance/shared/hooks/use-currencies"
import { currencyDisplayName } from "@/src/modules/finance/shared/lib/currency-display-name"
import { foldSearchText } from "@/src/shared/lib/search-text"
import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import {
  EMPTY_COMPACT_CLASS_NAME,
  Empty,
  EmptyHeader,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import { Field } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"
import { CheckIcon, SearchIcon, XIcon } from "lucide-react"
import { useEffect, useMemo, useState } from "react"

type CurrencyPickerSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  value: string
  enabled: boolean
  onSelect: (code: string) => void
  excludeCodes?: string[]
  title?: string
  /** Filter the list by ISO code or Spanish currency name. */
  searchable?: boolean
  /** Show the Spanish name under the code. */
  showNames?: boolean
  /** When set, only these codes are listed, in this order. The full catalog is not loaded. */
  codes?: readonly string[]
  /** Value of 1 unit of each code, expressed in `quoteCurrency`. Shown on the right of each card. */
  quotes?: ReadonlyMap<string, string | null>
  quoteCurrency?: string
}

function formatQuote(
  rate: string | null | undefined,
  currency: string,
  locale: string
): string {
  if (rate == null || rate === "") {
    return "—"
  }
  return formatFinanceMoney(Number(rate), {
    currency,
    showCents: true,
    compactNumbers: false,
    locale,
  })
}

export function CurrencyPickerSheet({
  open,
  onOpenChange,
  value,
  enabled,
  onSelect,
  excludeCodes = [],
  title = "Moneda",
  searchable = false,
  showNames = false,
  codes: allowedCodes,
  quotes,
  quoteCurrency,
}: CurrencyPickerSheetProps) {
  const formatLocale = useFormatLocale()
  const [search, setSearch] = useState("")
  const restricted = allowedCodes !== undefined
  const currenciesQuery = useCurrencies(enabled && open && !restricted)
  const current = value.trim().toUpperCase()
  const excluded = useMemo(
    () =>
      new Set(
        excludeCodes.map((code) => code.trim().toUpperCase()).filter(Boolean)
      ),
    [excludeCodes]
  )
  const listed = useMemo(() => {
    const seen = new Set<string>()
    const listedCodes: string[] = []
    const source = restricted
      ? (allowedCodes ?? [])
      : (currenciesQuery.data ?? [])
    for (const code of source) {
      const normalized = code.trim().toUpperCase()
      if (!normalized || excluded.has(normalized) || seen.has(normalized)) {
        continue
      }
      seen.add(normalized)
      listedCodes.push(normalized)
    }
    if (
      !restricted &&
      current &&
      !excluded.has(current) &&
      !seen.has(current)
    ) {
      listedCodes.push(current)
    }
    return restricted ? listedCodes : listedCodes.sort()
  }, [restricted, allowedCodes, currenciesQuery.data, current, excluded])

  const showQuotes = Boolean(quoteCurrency)
  const visible = useMemo(() => {
    if (!searchable) {
      return listed
    }
    const needle = foldSearchText(search.trim())
    if (!needle) {
      return listed
    }
    return listed.filter((code) => {
      const name = currencyDisplayName(code)
      return (
        foldSearchText(code).includes(needle) ||
        foldSearchText(name).includes(needle)
      )
    })
  }, [listed, search, searchable])

  useEffect(() => {
    if (!open) {
      // A picker can be replaced by another sheet without a close callback,
      // so reset on the open flag instead of the close handler.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSearch("")
    }
  }, [open])

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader title={title} />
        <SheetBody>
          {searchable ? (
            <div className="sticky top-0 z-10 shrink-0 bg-background">
              <Field className="gap-0.5">
                <InputGroup className="h-10 min-h-10 overflow-hidden px-1">
                  <InputGroupAddon align="inline-start">
                    <SearchIcon className="text-muted-foreground" />
                  </InputGroupAddon>
                  <InputGroupInput
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Buscar por código o nombre"
                    aria-label="Buscar moneda"
                    autoComplete="off"
                  />
                </InputGroup>
              </Field>
            </div>
          ) : null}
          {!restricted && currenciesQuery.isPending && listed.length === 0 ? (
            <div className="flex justify-center py-8">
              <Spinner />
            </div>
          ) : listed.length === 0 ? (
            <Empty className={EMPTY_COMPACT_CLASS_NAME}>
              <EmptyHeader>
                <EmptyTitle>No hay otras monedas</EmptyTitle>
              </EmptyHeader>
            </Empty>
          ) : visible.length === 0 ? (
            <Empty className={EMPTY_COMPACT_CLASS_NAME}>
              <EmptyHeader>
                <EmptyTitle>Ninguna moneda coincide</EmptyTitle>
              </EmptyHeader>
            </Empty>
          ) : (
            <ItemGroup className="gap-2">
              {visible.map((code) => {
                const selected = code === current
                return (
                  <Item
                    key={code}
                    render={
                      <button
                        type="button"
                        onClick={() => {
                          onSelect(code)
                          onOpenChange(false)
                        }}
                      />
                    }
                    className={cn(
                      "bg-card px-4 py-3",
                      PRESSABLE_CLASS,
                      selected && "border-primary"
                    )}
                  >
                    {showNames ? (
                      <>
                        <ItemMedia>
                          <CurrencyFlag code={code} />
                        </ItemMedia>
                        <ItemContent className="min-w-0">
                          <ItemTitle className="w-full">{code}</ItemTitle>
                          <ItemDescription className="text-xs">
                            {currencyDisplayName(code)}
                          </ItemDescription>
                        </ItemContent>
                      </>
                    ) : (
                      <ItemContent className="min-w-0">
                        <ItemTitle className="w-full">
                          <CurrencyTriggerLabel code={code} />
                        </ItemTitle>
                      </ItemContent>
                    )}
                    {showQuotes || selected ? (
                      <ItemActions className="gap-2">
                        {showQuotes ? (
                          <span className="text-sm text-muted-foreground tabular-nums">
                            {code === quoteCurrency
                              ? "Principal"
                              : formatQuote(
                                  quotes?.get(code),
                                  quoteCurrency ?? "",
                                  formatLocale
                                )}
                          </span>
                        ) : null}
                        {selected ? (
                          <CheckIcon className="size-4" aria-hidden />
                        ) : null}
                      </ItemActions>
                    ) : null}
                  </Item>
                )
              })}
            </ItemGroup>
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
