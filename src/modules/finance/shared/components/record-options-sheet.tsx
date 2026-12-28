"use client"

import { Fragment, type LucideIcon } from "react"

import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { cn } from "@/src/shared/lib/utils"
import { ChevronRightIcon, XIcon } from "lucide-react"

export type RecordOption = {
  id: string
  title: string
  description?: string
  icon: LucideIcon
  onPress: () => void
  destructive?: boolean
  disabled?: boolean
  /** También se revela al deslizar la fila (máximo dos por entidad). */
  quickAction?: boolean
  showChevron?: boolean
}

type RecordOptionsSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title?: string
  description?: string
  options: RecordOption[]
}

export function RecordOptionsSheet({
  open,
  onOpenChange,
  title = "Opciones",
  description,
  options,
}: RecordOptionsSheetProps) {
  const regularOptions = options.filter((option) => !option.destructive)
  const destructiveOptions = options.filter((option) => option.destructive)
  const groups = [
    { key: "regular", options: regularOptions, destructive: false },
    { key: "destructive", options: destructiveOptions, destructive: true },
  ].filter((group) => group.options.length > 0)

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader title={title} description={description} />
        <SheetBody>
          {groups.map((group, groupIndex) => (
            <Fragment key={group.key}>
              {groupIndex > 0 ? <ItemSeparator /> : null}
              <ItemGroup>
                {group.options.map((option, index) => {
                  const OptionIcon = option.icon
                  return (
                    <Item
                      key={option.id}
                      variant={option.disabled ? "plain" : "default"}
                      className={cn(
                        "px-3",
                        option.disabled &&
                          index !== group.options.length - 1 &&
                          "border-b border-border/60",
                        group.destructive &&
                          "border-destructive text-destructive",
                        option.disabled && "opacity-50"
                      )}
                      aria-disabled={option.disabled || undefined}
                      render={
                        option.disabled ? undefined : (
                          <button type="button" onClick={option.onPress} />
                        )
                      }
                    >
                      <ItemMedia variant="icon">
                        <OptionIcon />
                      </ItemMedia>
                      <ItemContent>
                        <ItemTitle>{option.title}</ItemTitle>
                        <ItemDescription className="truncate text-xs">
                          {option.description}
                        </ItemDescription>
                      </ItemContent>
                      {!option.disabled && option.showChevron ? (
                        <ItemActions>
                          <ChevronRightIcon
                            className="size-4 shrink-0 text-muted-foreground"
                            aria-hidden="true"
                          />
                        </ItemActions>
                      ) : null}
                    </Item>
                  )
                })}
              </ItemGroup>
            </Fragment>
          ))}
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
