"use client"

import type { CSSProperties, ReactNode } from "react"
import Link from "next/link"

import { LinkPendingOverlay } from "@/src/shared/components/shell/navigation-pending"

export function ProductRowFrame({
  href,
  disabled = false,
  onPress,
  className,
  style,
  ariaLabel,
  children,
}: {
  href?: string
  disabled?: boolean
  onPress?: () => void
  className: string
  style?: CSSProperties
  ariaLabel?: string
  children: ReactNode
}) {
  if (href && !disabled) {
    return (
      <Link
        href={href}
        className={className}
        style={style}
        aria-label={ariaLabel}
      >
        {children}
        <LinkPendingOverlay />
      </Link>
    )
  }

  return (
    <button
      type="button"
      onClick={onPress}
      disabled={disabled}
      className={className}
      style={style}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  )
}
