"use client"

import { ChevronRightIcon, type LucideIcon } from "lucide-react"
import Link from "next/link"

import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { LinkPendingOverlay } from "@/src/shared/components/shell/navigation-pending"

type ProductsShortcutProps = {
  href: string
  title: string
  description: string
  icon: LucideIcon
  /** Se pide al pasar el puntero o al enfocar con teclado, antes de abrir. */
  prefetch?: () => void
}

export function ProductsShortcut({
  href,
  title,
  description,
  icon: Icon,
  prefetch,
}: ProductsShortcutProps) {
  return (
    <div onPointerEnter={prefetch} onFocusCapture={prefetch}>
      <Item variant="default" className={"px-3"} render={<Link href={href} />}>
        <ItemMedia variant="icon">
          <Icon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>{title}</ItemTitle>
          <ItemDescription className="truncate text-xs">
            {description}
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />
          <LinkPendingOverlay />
        </ItemActions>
      </Item>
    </div>
  )
}
