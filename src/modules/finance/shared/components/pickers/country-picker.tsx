"use client"

import {
  COUNTRY_OPTIONS,
  countryName,
} from "@/src/modules/finance/shared/lib/countries"
import { foldSearchText } from "@/src/shared/lib/search-text"
import {
  EMPTY_COMPACT_CLASS_NAME,
  Empty,
  EmptyHeader,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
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
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"
import {
  CheckIcon,
  ChevronDownIcon,
  GlobeIcon,
  SearchIcon,
  XIcon,
} from "lucide-react"
import { useEffect, useMemo, useState } from "react"

type CountryTriggerProps = {
  country: string
  onClick: () => void
  placeholder?: string
}

export function CountryTrigger({
  country,
  onClick,
  placeholder = "Elige país",
}: CountryTriggerProps) {
  const label = country.trim() ? countryName(country) : placeholder
  return (
    <Item
      render={<button type="button" onClick={onClick} />}
      className={cn("h-14 gap-3 bg-card px-3", PRESSABLE_CLASS)}
    >
      <ItemMedia className="text-muted-foreground">
        <GlobeIcon className="size-4" aria-hidden />
      </ItemMedia>
      <ItemContent className="min-w-0">
        <ItemTitle className="w-full">{label}</ItemTitle>
      </ItemContent>
      <ItemActions>
        <ChevronDownIcon
          className="size-4 shrink-0 text-muted-foreground"
          aria-hidden
        />
      </ItemActions>
    </Item>
  )
}

type CountryPickerSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  value: string
  onSelect: (code: string) => void
}

export function CountryPickerSheet({
  open,
  onOpenChange,
  value,
  onSelect,
}: CountryPickerSheetProps) {
  const [search, setSearch] = useState("")
  const current = value.trim().toUpperCase()
  const visible = useMemo(() => {
    const needle = foldSearchText(search.trim())
    if (!needle) {
      return COUNTRY_OPTIONS
    }
    return COUNTRY_OPTIONS.filter(
      (option) =>
        foldSearchText(option.name).includes(needle) ||
        foldSearchText(option.code).includes(needle)
    )
  }, [search])

  useEffect(() => {
    if (!open) {
      // La hoja puede reemplazarse por otra sin callback de cierre.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSearch("")
    }
  }, [open])

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader title="País" />
        <SheetBody>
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
                  placeholder="Buscar país"
                  aria-label="Buscar país"
                  autoComplete="off"
                />
              </InputGroup>
            </Field>
          </div>
          {visible.length === 0 ? (
            <Empty className={EMPTY_COMPACT_CLASS_NAME}>
              <EmptyHeader>
                <EmptyTitle>Ningún país coincide</EmptyTitle>
              </EmptyHeader>
            </Empty>
          ) : (
            <ItemGroup className="gap-2">
              {visible.map((option) => {
                const selected = option.code === current
                return (
                  <Item
                    key={option.code}
                    render={
                      <button
                        type="button"
                        onClick={() => {
                          onSelect(option.code)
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
                    <ItemContent className="min-w-0">
                      <ItemTitle className="w-full">{option.name}</ItemTitle>
                    </ItemContent>
                    {selected ? (
                      <ItemActions>
                        <CheckIcon className="size-4" aria-hidden />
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
