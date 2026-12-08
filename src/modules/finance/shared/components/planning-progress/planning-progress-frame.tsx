"use client"

import Link from "next/link"
import type { CSSProperties, ReactNode } from "react"

import { LinkPendingOverlay } from "@/src/shared/components/shell/navigation-pending"
import { useLongPress } from "@/src/shared/hooks/use-long-press"

type PlanningProgressFrameProps = {
  className: string
  style?: CSSProperties
  href?: string
  onPress?: () => void
  onLongPress?: () => void
  disabled: boolean
  children: ReactNode
}

export function PlanningProgressFrame({
  className,
  style,
  href,
  onPress,
  onLongPress,
  disabled,
  children,
}: PlanningProgressFrameProps) {
  const pressHandlers = useLongPress(onLongPress)

  if (href) {
    return (
      <Link href={href} className={className} style={style} {...pressHandlers}>
        {children}
        <LinkPendingOverlay />
      </Link>
    )
  }

  if (onPress) {
    return (
      <button
        type="button"
        className={className}
        style={style}
        onClick={onPress}
        disabled={disabled}
        {...pressHandlers}
      >
        {children}
      </button>
    )
  }

  return (
    <div className={className} style={style}>
      {children}
    </div>
  )
}
