"use client"

import {
  BrandLogo,
  brandPreviewUrl,
} from "@/src/modules/finance/shared/components/brand-logo"
import { apiGet } from "@/src/config/api-client"
import { API_ENDPOINTS } from "@/src/shared/constants/api-endpoints"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemGroup,
  ItemMedia,
  ItemTitle,
  ItemValue,
} from "@/src/shared/components/ui/item"
import { SearchIcon } from "lucide-react"
import { useEffect, useState } from "react"

export type BrandHit = { name: string; domain: string }

type BrandPickerProps = {
  onSelect: (brand: BrandHit) => void
  /** Copy opcional para el campo de búsqueda; por defecto, la copia de marca. */
  placeholder?: string
}

export function BrandPicker({
  onSelect,
  placeholder = "Buscar banco o marca",
}: BrandPickerProps) {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<{ q: string; rows: BrandHit[] }>({
    q: "",
    rows: [],
  })
  const trimmed = query.trim()
  const visible =
    results.q === trimmed && trimmed.length >= 2 ? results.rows : []

  useEffect(() => {
    const q = query.trim()
    if (q.length < 2) {
      return
    }
    const ctrl = new AbortController()
    const timer = setTimeout(() => {
      void apiGet<BrandHit[]>(
        `${API_ENDPOINTS.FINANCE.BRANDS_SEARCH}?q=${encodeURIComponent(q)}`,
        ctrl.signal
      )
        .then((rows) => {
          if (!ctrl.signal.aborted) {
            setResults({ q, rows: Array.isArray(rows) ? rows : [] })
          }
        })
        .catch(() => {
          if (!ctrl.signal.aborted) {
            setResults({ q, rows: [] })
          }
        })
    }, 300)
    return () => {
      clearTimeout(timer)
      ctrl.abort()
    }
  }, [query])

  return (
    <div className="flex flex-col gap-2">
      <InputGroup className="h-10 min-h-10 overflow-hidden px-1">
        <InputGroupAddon align="inline-start">
          <SearchIcon className="text-muted-foreground" aria-hidden />
        </InputGroupAddon>
        <InputGroupInput
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          autoComplete="off"
        />
      </InputGroup>
      {visible.length > 0 ? (
        <ItemGroup className="gap-0 overflow-hidden rounded-xl border border-border">
          {visible.map((brand) => (
            <Item
              key={brand.domain}
              variant="plain"
              render={
                <button
                  type="button"
                  onClick={() => {
                    onSelect(brand)
                    setQuery("")
                    setResults({ q: "", rows: [] })
                  }}
                />
              }
              className="gap-2 px-3 py-2"
            >
              <ItemMedia>
                <BrandLogo
                  name={brand.name}
                  logoUrl={brandPreviewUrl(brand.domain)}
                  size={28}
                />
              </ItemMedia>
              <ItemContent className="min-w-0 gap-0">
                <ItemTitle className="w-full">{brand.name}</ItemTitle>
              </ItemContent>
              <ItemActions>
                <ItemValue className="max-w-[45vw] truncate text-xs md:max-w-[18rem] md:text-right">
                  {brand.domain}
                </ItemValue>
              </ItemActions>
            </Item>
          ))}
        </ItemGroup>
      ) : null}
    </div>
  )
}
