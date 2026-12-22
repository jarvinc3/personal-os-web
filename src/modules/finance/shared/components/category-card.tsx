"use client"

import type { ReactNode } from "react"

import { CategoryCardChip } from "@/src/modules/finance/shared/components/category-card/category-card-chip"
import { CategoryCardRow } from "@/src/modules/finance/shared/components/category-card/category-card-row"

export function subcategoryCountLabel(count: number): string {
  if (count === 1) {
    return "1 subcategoría"
  }
  return `${count} subcategorías`
}

export function CategoryCard({
  name,
  icon,
  color,
  isSystem,
  description,
  amount,
  onPress,
  leading,
  trailing,
  isLast = true,
  variant = "default",
  showOwnership = false,
  disabled = false,
  className,
}: {
  name: string
  icon: string | null
  color?: string | null
  isSystem: boolean
  description?: string
  /** Importe del chip; la fila no lo usa. */
  amount?: ReactNode
  onPress?: () => void
  leading?: ReactNode
  trailing?: ReactNode
  isLast?: boolean
  variant?: "default" | "pick" | "chip" | "inline"
  /** Marca sistema/personal; solo la vista de Categorías la pide. */
  showOwnership?: boolean
  disabled?: boolean
  className?: string
}) {
  const emoji = icon?.trim()
  const label = name.trim() || "Nueva categoría"

  // Variante compacta de la card; la galería /settings/appearance/cards la pinta (#272).
  if (variant === "chip" || variant === "inline") {
    return (
      <CategoryCardChip
        label={label}
        emoji={emoji || null}
        color={color}
        amount={amount}
        variant={variant}
        disabled={disabled}
        onPress={onPress}
      />
    )
  }

  return (
    <CategoryCardRow
      label={label}
      emoji={emoji || null}
      color={color}
      isSystem={isSystem}
      description={description}
      onPress={onPress}
      leading={leading}
      trailing={trailing}
      isLast={isLast}
      variant={variant}
      showOwnership={showOwnership}
      disabled={disabled}
      className={className}
    />
  )
}
