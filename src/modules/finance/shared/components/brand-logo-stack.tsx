"use client"

import type { CSSProperties } from "react"

import {
  BrandLogo,
  CardNetworkMark,
} from "@/src/modules/finance/shared/components/brand-logo"
import type { FinanceCardNetwork } from "@/src/modules/finance/shared/constants/catalog"
import type { FinanceCard } from "@/src/modules/finance/shared/types/entities.types"
import { cn } from "@/src/shared/lib/utils"

/** Parte del diámetro que cada logo tapa al anterior para verse como pila. */
const STACK_OVERLAP_RATIO = 0.25

export type BrandLogoStackItem =
  | { kind: "brand"; name: string; logoUrl?: string | null }
  | {
      kind: "network"
      network?: FinanceCardNetwork | string | null
      logoUrl?: string | null
    }

type BrandLogoStackProps = {
  /** De atrás hacia adelante: el primero queda debajo y el último encima. */
  logos: readonly BrandLogoStackItem[]
  size?: number
  /** Tamaño por clases cuando cambia con el punto de quiebre. */
  sizeClassName?: string
  /** Clases del anillo que separa cada logo de la superficie. */
  ringClassName?: string
  /** Color de la superficie de la card; pisa el color del anillo. */
  surfaceColor?: string | null
  /** Clases para cada logo, como el tamaño de las iniciales. */
  logoClassName?: string
  className?: string
}

/** El anillo de Tailwind lee `--tw-ring-color`; las cards lo pintan con su color propio. */
type StackRingStyle = CSSProperties & { "--tw-ring-color"?: string }

type CardBrandSource = Pick<
  FinanceCard,
  "institutionName" | "institutionLogoUrl" | "network" | "networkLogoUrl"
>

/** Logos de una tarjeta para la pila: la institución detrás y la red encima. */
export function cardBrandLogos(
  card: CardBrandSource
): readonly BrandLogoStackItem[] {
  return [
    {
      kind: "brand",
      name: card.institutionName,
      logoUrl: card.institutionLogoUrl,
    },
    {
      kind: "network",
      network: card.network,
      logoUrl: card.networkLogoUrl,
    },
  ]
}

export function BrandLogoStack({
  logos,
  size = 28,
  sizeClassName,
  ringClassName = "ring-2 ring-background",
  surfaceColor,
  logoClassName,
  className,
}: BrandLogoStackProps) {
  if (logos.length === 0) {
    return null
  }

  const overlap = Math.round(size * STACK_OVERLAP_RATIO)
  const stacked = logos.length > 1
  const ringStyle: StackRingStyle | undefined =
    stacked && surfaceColor ? { "--tw-ring-color": surfaceColor } : undefined

  return (
    <span
      data-slot="brand-logo-stack"
      className={cn("inline-flex shrink-0 items-center", className)}
    >
      {logos.map((logo, index) => {
        const itemClassName = cn(
          "shrink-0",
          stacked && ringClassName,
          logoClassName,
          index > 0 && "relative"
        )
        const itemStyle: StackRingStyle | undefined =
          index > 0 || ringStyle
            ? {
                ...(index > 0 ? { marginLeft: -overlap } : {}),
                ...ringStyle,
              }
            : undefined

        if (logo.kind === "network") {
          return (
            <CardNetworkMark
              key={`network-${index}`}
              network={logo.network}
              logoUrl={logo.logoUrl}
              size={size}
              sizeClassName={sizeClassName}
              className={itemClassName}
              style={itemStyle}
            />
          )
        }

        return (
          <BrandLogo
            key={`brand-${index}`}
            name={logo.name}
            logoUrl={logo.logoUrl}
            size={size}
            sizeClassName={sizeClassName}
            className={itemClassName}
            style={itemStyle}
          />
        )
      })}
    </span>
  )
}
