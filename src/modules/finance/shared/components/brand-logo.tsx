"use client"

import { FINANCE_CARD_NETWORK_LABEL } from "@/src/modules/finance/shared/constants/catalog"
import type { FinanceCardNetwork } from "@/src/modules/finance/shared/constants/catalog"
import { brandInitials } from "@/src/modules/finance/shared/components/brand-initials"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/src/shared/components/ui/avatar"
import { cn } from "@/src/shared/lib/utils"
import Image from "next/image"
import type { CSSProperties } from "react"

export { brandInitials } from "@/src/modules/finance/shared/components/brand-initials"

type BrandLogoProps = {
  name: string
  logoUrl?: string | null
  size?: number
  /** CSS classes for the box; when set they replace the numeric size. */
  sizeClassName?: string
  className?: string
  style?: CSSProperties
}

export function BrandLogo({
  name,
  logoUrl,
  size = 40,
  sizeClassName,
  className,
  style,
}: BrandLogoProps) {
  return (
    <Avatar
      style={sizeClassName ? style : { width: size, height: size, ...style }}
      className={cn("bg-surface", sizeClassName, className)}
    >
      {logoUrl ? (
        <AvatarImage
          keepMounted
          src={logoUrl}
          alt={name}
          className="bg-white object-contain"
          render={<Image src={logoUrl} alt={name} width={size} height={size} />}
        />
      ) : null}
      <AvatarFallback
        aria-label={name}
        className="bg-surface text-[0.65rem] font-semibold text-foreground"
      >
        {brandInitials(name)}
      </AvatarFallback>
    </Avatar>
  )
}

type CardNetworkMarkProps = {
  network?: FinanceCardNetwork | string | null
  logoUrl?: string | null
  size?: number
  sizeClassName?: string
  className?: string
  style?: CSSProperties
}

export function CardNetworkMark({
  network,
  logoUrl,
  size = 28,
  sizeClassName,
  className,
  style,
}: CardNetworkMarkProps) {
  const label =
    network && network in FINANCE_CARD_NETWORK_LABEL
      ? FINANCE_CARD_NETWORK_LABEL[network as FinanceCardNetwork]
      : network || "Tarjeta"
  return (
    <BrandLogo
      name={label}
      logoUrl={logoUrl}
      size={size}
      sizeClassName={sizeClassName}
      className={className}
      style={style}
    />
  )
}

export function brandPreviewUrl(domain: string): string | null {
  const publishable = process.env.NEXT_PUBLIC_LOGO_DEV_PUBLISHABLE_KEY?.trim()
  const normalized = domain
    .trim()
    .toLowerCase()
    .replace(/^www\./, "")
  if (!publishable || !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(normalized)) {
    return null
  }
  return `https://img.logo.dev/${encodeURIComponent(normalized)}?token=${encodeURIComponent(publishable)}&size=64&format=png&fallback=404`
}
