"use client"

import { WalletIcon } from "lucide-react"

import {
  Item,
  ItemContent,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"

type DestinationPickerNoneRowProps = {
  label: string
  onChoose: (destination: string) => void
}

export function DestinationPickerNoneRow({
  label,
  onChoose,
}: DestinationPickerNoneRowProps) {
  return (
    <Item
      render={<button type="button" onClick={() => onChoose("")} />}
      className={cn("gap-3 border-border bg-card px-3 py-3", PRESSABLE_CLASS)}
    >
      <ItemMedia variant="icon" className="text-muted-foreground">
        <WalletIcon aria-hidden />
      </ItemMedia>
      <ItemContent className="min-w-0">
        <ItemTitle className="w-full">{label}</ItemTitle>
      </ItemContent>
    </Item>
  )
}
