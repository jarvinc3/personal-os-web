"use client"

import { WalletIcon } from "lucide-react"

import {
  Item,
  ItemContent,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"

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
      className="gap-3 bg-card px-3 py-3"
    >
      <ItemMedia className="text-muted-foreground">
        <WalletIcon className="size-4" aria-hidden />
      </ItemMedia>
      <ItemContent className="min-w-0">
        <ItemTitle className="w-full">{label}</ItemTitle>
      </ItemContent>
    </Item>
  )
}
