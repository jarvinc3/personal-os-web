"use client"

import type { ReactNode } from "react"
import { TagsIcon } from "lucide-react"

import { cn } from "@/src/shared/lib/utils"

type CategoryCardChipProps = {
  label: string
  emoji: string | null
  color?: string | null
  amount?: ReactNode
  variant: "chip" | "inline"
  disabled: boolean
  onPress?: () => void
}

export function CategoryCardChip({
  label,
  emoji,
  color,
  amount,
  variant,
  disabled,
  onPress,
}: CategoryCardChipProps) {
  const chip = variant === "chip"
  const content = (
    <>
      {emoji ? (
        <span
          aria-hidden
          className={chip ? "text-sm leading-none" : "text-base leading-none"}
        >
          {emoji}
        </span>
      ) : (
        <TagsIcon
          className={chip ? "size-3.5 shrink-0" : "size-4 shrink-0"}
          style={color ? { color } : undefined}
          aria-hidden
        />
      )}
      <span className="min-w-0 truncate">{label}</span>
      {chip && amount ? (
        <span className="shrink-0 text-[11px] font-semibold tabular-nums opacity-80">
          {amount}
        </span>
      ) : null}
    </>
  )
  const className = cn(
    "inline-flex w-fit max-w-full items-center gap-1 text-xs font-medium",
    chip && "h-7 rounded-full px-2.5",
    chip && !color && "bg-muted",
    disabled && "cursor-not-allowed opacity-50",
    !disabled && onPress && "cursor-pointer"
  )
  const style =
    chip && color
      ? {
          backgroundColor: `color-mix(in srgb, ${color} 18%, transparent)`,
        }
      : undefined

  if (onPress) {
    return (
      <button
        type="button"
        onClick={onPress}
        disabled={disabled}
        className={className}
        style={style}
      >
        {content}
      </button>
    )
  }

  return (
    <span className={className} style={style}>
      {content}
    </span>
  )
}
