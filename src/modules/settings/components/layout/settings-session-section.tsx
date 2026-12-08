"use client"

import { SettingsSection } from "@/src/modules/settings/components/layout/settings-section"
import { useAuth } from "@/src/modules/auth"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { LogOut } from "lucide-react"

export function SettingsSessionSection() {
  const { logoutMutation } = useAuth()

  return (
    <SettingsSection title="Sesión" divided={false}>
      <Item
        variant="plain"
        className="min-h-[52px] px-3 py-3"
        render={
          <button type="button" onClick={() => logoutMutation.mutate()} />
        }
      >
        <ItemContent className="gap-0.5">
          <ItemTitle className="text-sm font-normal text-destructive md:text-base">
            Cerrar sesión
          </ItemTitle>
        </ItemContent>
        <ItemActions>
          <LogOut className="size-4 text-destructive" />
        </ItemActions>
      </Item>
    </SettingsSection>
  )
}
