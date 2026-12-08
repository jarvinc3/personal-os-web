"use client"

type RingArcProps = {
  d: string
  color: string
  thickness: number
  opacity: number
}

export function RingArc({ d, color, thickness, opacity }: RingArcProps) {
  return (
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={thickness}
      strokeLinecap="round"
      strokeOpacity={opacity}
    />
  )
}
