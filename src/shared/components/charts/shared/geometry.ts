export const TAU = Math.PI * 2
export const TOP_ANGLE = -Math.PI / 2

export function clamp(value: number, min = 0, max = 1): number {
  if (!Number.isFinite(value)) {
    return min
  }
  return Math.min(Math.max(value, min), max)
}

export function roundCoordinate(value: number): number {
  return Math.round(value * 1000) / 1000
}

export type PolarInput = {
  radius: number
  angle: number
  centerX: number
  centerY: number
}

export function polar({
  radius,
  angle,
  centerX,
  centerY,
}: PolarInput): [number, number] {
  return [
    roundCoordinate(centerX + radius * Math.cos(angle)),
    roundCoordinate(centerY + radius * Math.sin(angle)),
  ]
}

export function textAnchorFor(cosine: number): "start" | "middle" | "end" {
  if (cosine > 0.3) {
    return "start"
  }
  if (cosine < -0.3) {
    return "end"
  }
  return "middle"
}

export type SectorPathInput = {
  centerX: number
  centerY: number
  innerRadius: number
  outerRadius: number
  startAngle: number
  endAngle: number
}

/** Annular sector without corner rounding. */
export function sectorPath({
  centerX,
  centerY,
  innerRadius,
  outerRadius,
  startAngle,
  endAngle,
}: SectorPathInput): string {
  const [startOuterX, startOuterY] = polar({
    radius: outerRadius,
    angle: startAngle,
    centerX,
    centerY,
  })
  const [endOuterX, endOuterY] = polar({
    radius: outerRadius,
    angle: endAngle,
    centerX,
    centerY,
  })
  const [endInnerX, endInnerY] = polar({
    radius: innerRadius,
    angle: endAngle,
    centerX,
    centerY,
  })
  const [startInnerX, startInnerY] = polar({
    radius: innerRadius,
    angle: startAngle,
    centerX,
    centerY,
  })
  const largeArc = endAngle - startAngle > Math.PI ? 1 : 0

  return [
    `M${startInnerX} ${startInnerY}`,
    `L${startOuterX} ${startOuterY}`,
    `A${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${endOuterX} ${endOuterY}`,
    `L${endInnerX} ${endInnerY}`,
    `A${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${startInnerX} ${startInnerY}`,
    "Z",
  ].join("")
}

export type ArcPathInput = {
  centerX: number
  centerY: number
  radius: number
  startAngle: number
  endAngle: number
}

/** Open arc along a circle. Returns an empty path for a zero sweep. */
export function arcPath({
  centerX,
  centerY,
  radius,
  startAngle,
  endAngle,
}: ArcPathInput): string {
  if (endAngle <= startAngle || radius <= 0) {
    return ""
  }
  const [startX, startY] = polar({
    radius,
    angle: startAngle,
    centerX,
    centerY,
  })
  const [endX, endY] = polar({ radius, angle: endAngle, centerX, centerY })
  const largeArc = endAngle - startAngle > Math.PI ? 1 : 0

  return `M${startX} ${startY}A${radius} ${radius} 0 ${largeArc} 1 ${endX} ${endY}`
}

export type RoundSectorInput = {
  center: number
  innerRadius: number
  outerRadius: number
  startAngle: number
  endAngle: number
  cornerRadius: number
}

/**
 * Annular sector with rounded corners. Every corner radius is capped by the
 * sector width so the inner arc never flips.
 */
export function roundSector({
  center,
  innerRadius,
  outerRadius,
  startAngle,
  endAngle,
  cornerRadius,
}: RoundSectorInput): string {
  const span = endAngle - startAngle
  const outerCorner = Math.max(
    0.5,
    Math.min(
      cornerRadius,
      (outerRadius - innerRadius) / 2 - 0.5,
      span * outerRadius * 0.45
    )
  )
  const innerCorner = Math.max(
    0.5,
    Math.min(
      cornerRadius * 0.45,
      (outerRadius - innerRadius) / 2 - 0.5,
      span * innerRadius * 0.2
    )
  )
  const point = (radius: number, angle: number) =>
    polar({ radius, angle, centerX: center, centerY: center }).join(" ")

  return (
    `M${point(innerRadius + innerCorner, startAngle)}` +
    `L${point(outerRadius - outerCorner, startAngle)}` +
    `Q${point(outerRadius, startAngle)} ${point(outerRadius, startAngle + outerCorner / outerRadius)}` +
    `A${outerRadius} ${outerRadius} 0 0 1 ${point(outerRadius, endAngle - outerCorner / outerRadius)}` +
    `Q${point(outerRadius, endAngle)} ${point(outerRadius - outerCorner, endAngle)}` +
    `L${point(innerRadius + innerCorner, endAngle)}` +
    `Q${point(innerRadius, endAngle)} ${point(innerRadius, endAngle - innerCorner / innerRadius)}` +
    `A${innerRadius} ${innerRadius} 0 0 0 ${point(innerRadius, startAngle + innerCorner / innerRadius)}` +
    `Q${point(innerRadius, startAngle)} ${point(innerRadius + innerCorner, startAngle)}Z`
  )
}

export type Point = [number, number]

/** Smooth curve through the points, using the midpoint between neighbors. */
export function smoothPath(points: readonly Point[]): string {
  if (points.length === 0) {
    return ""
  }
  if (points.length === 1) {
    return `M${points[0]![0]} ${points[0]![1]}`
  }

  let path = `M${roundCoordinate(points[0]![0])} ${roundCoordinate(points[0]![1])}`
  for (let index = 1; index < points.length - 1; index += 1) {
    const point = points[index]!
    const next = points[index + 1]!
    const middleX = (point[0] + next[0]) / 2
    const middleY = (point[1] + next[1]) / 2
    path += `Q${roundCoordinate(point[0])} ${roundCoordinate(point[1])} ${roundCoordinate(middleX)} ${roundCoordinate(middleY)}`
  }
  const last = points[points.length - 1]!
  return `${path}L${roundCoordinate(last[0])} ${roundCoordinate(last[1])}`
}

export function pointsAttribute(points: readonly Point[]): string {
  return points
    .map(
      ([pointX, pointY]) =>
        `${roundCoordinate(pointX)},${roundCoordinate(pointY)}`
    )
    .join(" ")
}

export function areaPath(
  topPoints: readonly Point[],
  bottomPoints: readonly Point[]
): string {
  const line = smoothPath(topPoints)
  if (!line) {
    return ""
  }
  const bottom = bottomPoints
    .map(
      ([pointX, pointY]) =>
        `L${roundCoordinate(pointX)} ${roundCoordinate(pointY)}`
    )
    .join("")
  return `${line}${bottom}Z`
}

/** Largest value with a small headroom, never below one. */
export function chartMax(values: readonly number[], headroom = 1.08): number {
  const finiteValues = values.filter(Number.isFinite)
  const max = finiteValues.length === 0 ? 0 : Math.max(...finiteValues)
  return Math.max(1, max * headroom)
}

/** Ugly decimal values collapse to an integer or one decimal. */
export function formatChartValue(value: number): string {
  if (!Number.isFinite(value)) {
    return "0"
  }
  if (Math.abs(value) >= 10) {
    return `${Math.round(value)}`
  }
  return `${Math.round(value * 10) / 10}`
}

/** Sum of the values before each position. Pure, so render stays predictable. */
export function prefixSums(values: readonly number[]): number[] {
  return values.map((_, index) =>
    values.slice(0, index).reduce((sum, value) => sum + value, 0)
  )
}

export function percentage(value: number, total: number): number {
  if (!Number.isFinite(value) || !Number.isFinite(total) || total <= 0) {
    return 0
  }
  return clamp(value / total) * 100
}
