"use client"

import type { CSSProperties, ReactNode } from "react"
import { LockIcon, TagsIcon, UserIcon } from "lucide-react"

import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import { cn } from "@/src/shared/lib/utils"

type CategoryCardRowProps = {
  label: string
  emoji: string | null
  color?: string | null
  isSystem: boolean
  description?: string
  onPress?: () => void
  leading?: ReactNode
  trailing?: ReactNode
  isLast: boolean
  variant: "default" | "pick"
  showOwnership?: boolean
  disabled: boolean
  className?: string
}

type CategoryRowTintStyle = CSSProperties & {
  "--category-row-bg": string
}

function categoryRowMedia({
  leading,
  emoji,
  color,
  empty,
}: {
  leading: ReactNode
  emoji: string | null
  color: string | null | undefined
  empty: boolean
}): ReactNode {
  const mediaContent =
    leading ??
    (emoji ? (
      <span className="text-lg leading-none" aria-hidden>
        {emoji}
      </span>
    ) : null)
  const mediaStyle = color
    ? { backgroundColor: `color-mix(in srgb, ${color} 18%, transparent)` }
    : undefined

  if (mediaContent) {
    return (
      <ItemMedia
        className={cn(
          "h-10 w-max min-w-10 rounded-full px-1",
          empty && "bg-card"
        )}
        style={mediaStyle}
      >
        {mediaContent}
      </ItemMedia>
    )
  }

  return (
    <ItemMedia
      variant="icon"
      className={cn(empty && "bg-card")}
      style={mediaStyle}
    >
      <TagsIcon style={color ? { color } : undefined} />
    </ItemMedia>
  )
}

function categoryOwnershipMark({
  variant,
  isSystem,
  showOwnership,
}: {
  variant: "default" | "pick"
  isSystem: boolean
  showOwnership: boolean
}): ReactNode {
  if (!showOwnership || variant === "pick") {
    return null
  }
  return (
    <span
      role="img"
      aria-label={isSystem ? "Sistema" : "Personal"}
      className="flex text-muted-foreground"
    >
      {isSystem ? (
        <LockIcon className="size-4" />
      ) : (
        <UserIcon className="size-4" />
      )}
    </span>
  )
}

function categoryRowContent({
  label,
  description,
}: {
  label: string
  description?: string
}): ReactNode {
  return (
    <ItemContent>
      <ItemTitle>{label}</ItemTitle>
      {description ? (
        <ItemDescription className="truncate text-xs">
          {description}
        </ItemDescription>
      ) : null}
    </ItemContent>
  )
}

function plainRowClassName({
  empty,
  className,
  isLast,
  disabled,
}: {
  empty: boolean
  className?: string
  isLast: boolean
  disabled: boolean
}): string {
  return cn(
    "pr-4",
    empty && "bg-background",
    className,
    !isLast && "border-b border-border/60",
    disabled && "opacity-50"
  )
}

function interactiveRowClassName({
  color,
  className,
}: {
  color: string | null | undefined
  className?: string
}): string {
  return cn(
    "group/category-row relative flex w-full items-stretch overflow-hidden rounded-2xl border border-border transition-colors",
    color ? "bg-[var(--category-row-bg)]" : "bg-card",
    "has-[button:focus-visible]:border-ring has-[button:focus-visible]:ring-[3px] has-[button:focus-visible]:ring-ring/50",
    className
  )
}

function categoryRowTintStyle(
  color: string | null | undefined
): CategoryRowTintStyle | undefined {
  if (!color) {
    return undefined
  }
  return {
    "--category-row-bg": `color-mix(in srgb, ${color} 32%, var(--card))`,
  }
}

function categoryRowPlainStyle(
  color: string | null | undefined
): CSSProperties | undefined {
  if (!color) {
    return undefined
  }
  return { backgroundColor: `color-mix(in srgb, ${color} 32%, var(--card))` }
}

export function CategoryCardRow({
  label,
  emoji,
  color,
  isSystem,
  description,
  onPress,
  leading,
  trailing,
  isLast,
  variant,
  showOwnership = false,
  disabled,
  className,
}: CategoryCardRowProps) {
  const empty = variant === "pick"
  const interactive = Boolean(onPress) && !disabled
  const media = categoryRowMedia({ leading, emoji, color, empty })
  const ownershipMark = categoryOwnershipMark({
    variant,
    isSystem,
    showOwnership,
  })
  const content = categoryRowContent({ label, description })

  if (!interactive) {
    return (
      <Item
        variant="plain"
        className={plainRowClassName({ empty, className, isLast, disabled })}
        style={categoryRowPlainStyle(color)}
        aria-disabled={disabled || undefined}
      >
        {media}
        {content}
        {ownershipMark || trailing ? (
          <ItemActions>
            {ownershipMark}
            {trailing}
          </ItemActions>
        ) : null}
      </Item>
    )
  }

  return (
    <div
      className={interactiveRowClassName({ color, className })}
      style={categoryRowTintStyle(color)}
    >
      <Item
        variant="plain"
        className="min-w-0 flex-1 rounded-none border-0 bg-transparent pr-4 focus-visible:border-0 focus-visible:ring-0"
        render={<button type="button" onClick={onPress} />}
      >
        {media}
        {content}
        {ownershipMark ? <ItemActions>{ownershipMark}</ItemActions> : null}
      </Item>
      {trailing ? (
        <div className="flex shrink-0 items-center pr-2">{trailing}</div>
      ) : null}
    </div>
  )
}
