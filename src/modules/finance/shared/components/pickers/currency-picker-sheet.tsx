"use client"

import { Money } from "@/src/modules/finance/shared/components/money"
import { CurrencyPickerList } from "@/src/modules/finance/shared/components/pickers/currency-picker-list"
import { PickerCancelFooter } from "@/src/modules/finance/shared/components/pickers/picker-cancel-footer"
import { CurrencyPickerSearch } from "@/src/modules/finance/shared/components/pickers/currency-picker-search"
import { useCurrencies } from "@/src/modules/finance/shared/hooks/money/use-currencies"
import { currencyDisplayName } from "@/src/modules/finance/shared/lib/currency/currency-display-name"
import { foldSearchText } from "@/src/shared/lib/format/search-text"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { Drawer, DrawerContent } from "@/src/shared/components/ui/drawer"
import { useEffect, useMemo, useState, type ReactNode } from "react"

function quoteLabelFor({
  code,
  quoteCurrency,
  quotes,
  formatLocale,
}: {
  code: string
  quoteCurrency: string | undefined
  quotes: ReadonlyMap<string, string | null> | undefined
  formatLocale: string
}): ReactNode {
  if (code === quoteCurrency) {
    return "Principal"
  }
  const rate = quotes?.get(code)
  if (rate == null || rate === "") {
    return "—"
  }
  return (
    <Money
      value={Number(rate)}
      display={{
        currency: quoteCurrency ?? "",
        showCents: true,
        compactNumbers: false,
        locale: formatLocale,
      }}
    />
  )
}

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

  function chooseCurrency(code: string) {
    onSelect(code)
    onOpenChange(false)
  }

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
            <CurrencyPickerSearch search={search} onSearchChange={setSearch} />
          ) : null}
          <CurrencyPickerList
            restricted={restricted}
            isPending={currenciesQuery.isPending}
            listedCount={listed.length}
            visible={visible}
            current={current}
            showNames={showNames}
            showQuotes={showQuotes}
            quoteLabelFor={(code) =>
              quoteLabelFor({ code, quoteCurrency, quotes, formatLocale })
            }
            onChoose={chooseCurrency}
          />
        </SheetBody>
        <PickerCancelFooter onCancel={() => onOpenChange(false)} />
      </DrawerContent>
    </Drawer>
  )
}
