"use client"

import type { ReactNode } from "react"
import Link from "next/link"

import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"

export function ProductInlineMention({
  href,
  disabled = false,
  onPress,
  children,
}: {
  href?: string
  disabled?: boolean
  onPress?: () => void
  children: ReactNode
}) {
  const className = cn(
    "inline-flex max-w-full min-w-0 items-center gap-1.5 align-middle",
    disabled ? "cursor-not-allowed opacity-50" : PRESSABLE_CLASS
  )

  if (href && !disabled) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    )
  }

  if (onPress) {
    return (
      <button
        type="button"
        onClick={onPress}
        disabled={disabled}
        className={className}
      >
        {children}
      </button>
    )
  }

  return (
    <span
      className={cn(
        "inline-flex max-w-full min-w-0 items-center gap-1.5 align-middle",
        disabled && "opacity-50"
      )}
    >
      {children}
    </span>
  )
}
