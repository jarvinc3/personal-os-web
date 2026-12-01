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
import { appToast } from "@/src/shared/lib/app-toast"
import { cn } from "@/src/shared/lib/utils"
import { CheckIcon, GlobeIcon, SearchIcon, XIcon } from "lucide-react"
import { useMemo, useState } from "react"

/** Every zone the browser knows, plus the current one when it lists an alias. */
function zoneOptions(current: string): string[] {
  const zones = new Set(Intl.supportedValuesOf("timeZone"))
  if (current) {
    zones.add(current)
  }
  return [...zones].sort((left, right) => left.localeCompare(right))
}

export function EditTimeZoneSheet({ open, onOpenChange }: SettingsSheetProps) {
  const { profileQuery, updateProfileMutation } = useProfile()
  const current = profileQuery.data?.timezone ?? ""
  const [search, setSearch] = useState("")
  const options = useMemo(() => zoneOptions(current), [current])
  const visible = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) {
      return options
    }
    return options.filter((zone) => zone.toLowerCase().includes(term))
  }, [options, search])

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
      <DrawerContent>
        <SheetHeader
          title="Zona horaria"
          description="Las fechas y horas de Finanzas se muestran en esta zona."
        />
        <SheetBody>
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
          <ItemGroup className="max-h-80 gap-0 overflow-y-auto">
            {visible.map((zone) => {
              const isCurrent = zone === current
              return (
                <Item
                  key={zone}
                  render={
                    <button
                      type="button"
                      onClick={() => choose(zone)}
                      aria-current={isCurrent ? "true" : undefined}
                    />
                  }
                  variant="plain"
                  className={cn(
                    "rounded-xl px-2 py-2.5",
                    isCurrent ? "text-foreground" : "text-muted-foreground"
                  )}
                >
                  <ItemMedia>
                    <GlobeIcon className="size-4" aria-hidden />
                  </ItemMedia>
                  <ItemContent className="min-w-0">
                    <ItemTitle className="w-full truncate font-normal">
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
            })}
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
