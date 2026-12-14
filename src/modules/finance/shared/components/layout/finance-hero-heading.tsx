import type { ReactNode } from "react"

type FinanceHeroHeadingProps = {
  label: string
  /** Icono opcional a la izquierda del rótulo; el llamador decide su tamaño y color. */
  icon?: ReactNode
  /** Nodo opcional después del rótulo, como la ayuda de glosario. */
  aside?: ReactNode
}

/** Rótulo centrado de la cabecera: icono, texto y ayuda opcional. */
export function FinanceHeroHeading({
  label,
  icon,
  aside,
}: FinanceHeroHeadingProps) {
  return (
    <p className="flex items-center justify-center gap-2 self-center">
      {icon}
      <span className="text-base font-medium text-foreground">{label}</span>
      {aside}
    </p>
  )
}
