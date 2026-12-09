import type { CSSProperties, ElementType, HTMLAttributes } from "react"

import { cn } from "@/src/shared/lib/utils"

const DEFAULT_SPREAD_PX_PER_CHARACTER = 2

export type TextShimmerProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  /** Texto: el brillo se calcula por su largo, no por nodos sueltos. */
  children: string
  as?: ElementType
  /** Píxeles de brillo por carácter. */
  spread?: number
}

/**
 * Texto con el brillo de la utilidad `shimmer` del CSS global. Ese brillo se
 * apaga solo con `prefers-reduced-motion`, así que no hace falta otra rama.
 */
function Shimmer({
  children,
  as: Component = "span",
  className,
  spread = DEFAULT_SPREAD_PX_PER_CHARACTER,
  style,
  ...props
}: TextShimmerProps) {
  const shimmerStyle = {
    ...style,
    "--shimmer-spread": `${children.length * spread}px`,
  } as CSSProperties

  return (
    <Component
      data-slot="shimmer"
      className={cn("shimmer", className)}
      style={shimmerStyle}
      {...props}
    >
      {children}
    </Component>
  )
}

export { Shimmer }
