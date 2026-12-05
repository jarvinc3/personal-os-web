"use client"

import { useProfile } from "@/src/modules/settings/hooks/use-profile"
import type { SettingsSheetProps } from "@/src/modules/settings/types/sheet.types"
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
  Item,
  ItemActions,
  ItemContent,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { cn } from "@/src/shared/lib/utils"
import { CheckIcon, GlobeIcon, SearchIcon, XIcon } from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"

/** Every zone the browser knows, plus the current one when it lists an alias. */
function zoneOptions(current: string): string[] {
  const zones = new Set(Intl.supportedValuesOf("timeZone"))
  if (current) {
    zones.add(current)
  }
  return [...zones].sort((left, right) => left.localeCompare(right))
}

/** Deja la fila centrada en la lista sin arrastrar el resto de la página. */
function centerRow(list: HTMLElement, row: HTMLElement) {
  const listBox = list.getBoundingClientRect()
  const rowBox = row.getBoundingClientRect()
  list.scrollTop +=
    rowBox.top - listBox.top - list.clientHeight / 2 + rowBox.height / 2
}

type ZoneOptionProps = {
  zone: string
  isCurrent: boolean
  onChoose: (zone: string) => void
}

function ZoneOption({ zone, isCurrent, onChoose }: ZoneOptionProps) {
  return (
    <Item
      render={
        <button
          type="button"
          onClick={() => onChoose(zone)}
          aria-current={isCurrent ? "true" : undefined}
          data-zone-current={isCurrent ? "true" : undefined}
        />
      }
      variant="plain"
      className={cn(
        "rounded-xl px-2 py-2.5",
        isCurrent ? "bg-muted text-foreground" : "text-muted-foreground"
      )}
    >
      <ItemMedia>
        <GlobeIcon className="size-4" aria-hidden />
      </ItemMedia>
      <ItemContent className="min-w-0">
        <ItemTitle
          className={cn(
            "w-full truncate",
            isCurrent ? "font-medium" : "font-normal"
          )}
        >
          {zone}
        </ItemTitle>
      </ItemContent>
      {isCurrent ? (
        <ItemActions>
          <CheckIcon className="size-4" aria-hidden />
        </ItemActions>
      ) : null}
    </Item>
  )
}

export function EditTimeZoneSheet({ open, onOpenChange }: SettingsSheetProps) {
  const { profileQuery, updateProfileMutation } = useProfile()
  const current = profileQuery.data?.timezone ?? ""
  const [search, setSearch] = useState("")
  const [listElement, setListElement] = useState<HTMLDivElement | null>(null)
  const centeredForOpenRef = useRef(false)
  const options = useMemo(() => zoneOptions(current), [current])
  const visible = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) {
      return options
    }
    return options.filter((zone) => zone.toLowerCase().includes(term))
  }, [options, search])

  // Al abrir, la zona actual queda a la vista aunque la lista empiece por la A.
  // La lista entra al DOM con la hoja, así que se guarda en estado para repetir
  // el centrado en cuanto existe.
  useEffect(() => {
    if (!open) {
      centeredForOpenRef.current = false
      return
    }
    if (!current || centeredForOpenRef.current || !listElement) {
      return
    }
    const currentRow = listElement.querySelector<HTMLElement>(
      "[data-zone-current=true]"
    )
    if (!currentRow) {
      return
    }
    centerRow(listElement, currentRow)
    centeredForOpenRef.current = true
  }, [open, current, listElement])

  function choose(zone: string) {
    if (zone === current) {
      onOpenChange(false)
      return
    }
    updateProfileMutation.mutate(
      { timezone: zone },
      {
        onSuccess: () => {
          appToast.success({ text1: "Zona horaria actualizada" })
          onOpenChange(false)
        },
      }
    )
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="data-[swipe-axis=y]:h-[85dvh]">
        <SheetHeader
          title="Zona horaria"
          description="Las fechas y horas de Finanzas se muestran en esta zona."
        />
        <SheetBody className="overflow-hidden">
          <Field className="gap-0.5">
            <InputGroup className="h-10 overflow-hidden px-1">
              <InputGroupAddon align="inline-start">
                <SearchIcon className="text-muted-foreground" />
              </InputGroupAddon>
              <InputGroupInput
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar una zona"
                aria-label="Buscar una zona horaria"
              />
            </InputGroup>
          </Field>
          <ItemGroup
            ref={setListElement}
            className="scrollbar-hide min-h-0 flex-1 gap-0 overflow-y-auto"
          >
            {visible.map((zone) => (
              <ZoneOption
                key={zone}
                zone={zone}
                isCurrent={zone === current}
                onChoose={choose}
              />
            ))}
            {visible.length === 0 ? (
              <Empty className={EMPTY_COMPACT_CLASS_NAME}>
                <EmptyHeader>
                  <EmptyTitle>Ninguna zona coincide</EmptyTitle>
                </EmptyHeader>
              </Empty>
            ) : null}
          </ItemGroup>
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
