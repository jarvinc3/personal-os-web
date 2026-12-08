"use client"

import { resolveFinanceDangerZoneState } from "@/src/modules/finance/settings/lib/finance-settings-danger-zone"
import { SETTINGS_SHEET_KEYS, WipeDataSheet } from "@/src/modules/settings"
import { SETTINGS_REGISTRY } from "@/src/modules/settings/constants/settings-metadata"
import { DATA_APP } from "@/src/modules/settings/types/wipe.types"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import { Card } from "@/src/shared/components/ui/card"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { ChevronRightIcon, Trash2 } from "lucide-react"
import type { ReactNode } from "react"

type FinanceSettingsDangerZoneProps = {
  isPending: boolean
  isError: boolean
  isFetching: boolean
  hasBranches: boolean
  onRetry: () => void
  email: string
}

export function FinanceSettingsDangerZone({
  isPending,
  isError,
  isFetching,
  hasBranches,
  onRetry,
  email,
}: FinanceSettingsDangerZoneProps) {
  const wipeSheet = useSheetParam(SETTINGS_SHEET_KEYS.wipeData)
  const state = resolveFinanceDangerZoneState({
    isPending,
    isError,
    hasBranches,
  })

  let content: ReactNode
  if (state === "loading" || state === "empty") {
    content = null
  } else if (state === "error") {
    content = (
      <ErrorState
        message="No se pudieron cargar las ramas de datos de Finanzas."
        onRetry={onRetry}
        isRetrying={isFetching}
      />
    )
  } else {
    content = (
      <section className="flex flex-col gap-2">
        <div className="flex min-w-0 flex-col gap-0.5 px-1">
          <h2 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Zona de peligro
          </h2>
          <p className="text-xs text-muted-foreground">
            Borra solo las ramas de Finanzas que elijas. La cuenta y sus
            preferencias se conservan.
          </p>
        </div>
        <Card className="gap-0 bg-card p-1">
          <ItemGroup className="gap-0">
            <Item
              variant="plain"
              className="min-h-[52px] px-3 py-3"
              render={
                <button type="button" onClick={() => wipeSheet.setOpen(true)} />
              }
            >
              <ItemMedia
                className="size-9 rounded-md"
                style={{
                  backgroundColor: `${SETTINGS_REGISTRY.danger.accent}20`,
                }}
              >
                <Trash2 className="size-4.5 text-destructive" />
              </ItemMedia>
              <ItemContent className="gap-0.5">
                <ItemTitle className="text-sm font-normal text-destructive md:text-base">
                  Vaciar datos de Finanzas
                </ItemTitle>
                <ItemDescription className="text-xs">
                  Elige qué ramas vaciar: movimientos y saldos, productos,
                  planificación, y comercios y categorías.
                </ItemDescription>
              </ItemContent>
              <ItemActions>
                <ChevronRightIcon className="size-4.5 text-muted-foreground" />
              </ItemActions>
            </Item>
          </ItemGroup>
        </Card>
      </section>
    )
  }

  return (
    <>
      {content}
      <WipeDataSheet
        open={wipeSheet.open}
        onOpenChange={wipeSheet.setOpen}
        email={email}
        app={DATA_APP.FINANCE}
        title="Vaciar datos de Finanzas"
        description="Elige las ramas de Finanzas que quieres vaciar. La cuenta se conserva."
      />
    </>
  )
}
