/** Drawing constants measured from the reference mockup in `docs/suggest/image.png`. */
export const RING_THICKNESS = 14
export const RING_SPACING = 21
export const INNERMOST_RADIUS = 56
export const ACTIVE_EXTRA_THICKNESS = 6
/** Arcs start at twelve o'clock; a half turn is the whole gauge. */
export const START_ANGLE = 90
/** A hair under 180° so the semicircle stays the short SVG arc. Exactly 180° is ambiguous and some browsers drop it. */
export const MAX_SWEEP = 179.5
export const TRACK_OPACITY = 0.13
export const UNMEASURED_TRACK_OPACITY = 0.32
/** The debt side of an arc: same colour, paler than the solid assets. */
export const DEBT_ARC_OPACITY = 0.5
/** Room past the stroke so a round cap is not shaved by the viewBox. */
export const CAP_PAD = 2

const DEGREES_PER_PERCENT = 1.8

function ringPoint(radius: number, angleDegrees: number): string {
  const radians = (angleDegrees * Math.PI) / 180
  const pointHorizontally = (radius * Math.cos(radians)).toFixed(2)
  const pointVertically = (-radius * Math.sin(radians)).toFixed(2)
  return `${pointHorizontally} ${pointVertically}`
}

export function sweepDegrees(percent: number): number {
  if (!Number.isFinite(percent) || percent <= 0) {
    return 0
  }
  return Math.min(percent * DEGREES_PER_PERCENT, MAX_SWEEP)
}

type ArcDirection = "clockwise" | "counterclockwise"

type ArcPathInput = {
  radius: number
  startDegrees: number
  sweep: number
  direction?: ArcDirection
}

export function arcPath({
  radius,
  startDegrees,
  sweep,
  direction = "clockwise",
}: ArcPathInput): string {
  if (!Number.isFinite(sweep) || sweep <= 0) {
    return ""
  }
  const endDegrees =
    direction === "clockwise" ? startDegrees - sweep : startDegrees + sweep
  const start = ringPoint(radius, startDegrees)
  const end = ringPoint(radius, endDegrees)
  const sweepFlag = direction === "clockwise" ? 1 : 0
  return `M ${start} A ${radius} ${radius} 0 0 ${sweepFlag} ${end}`
}

type RingLayoutInput = {
  ringCount: number
  /** Assets keep the right half; debts only get the left half when both groups exist. */
  showsBothGroups: boolean
}

/** Radii, viewBox and centre placement of the ring gauge for N slices. */
export function ringLayout({ ringCount, showsBothGroups }: RingLayoutInput): {
  outerEdge: number
  chartLeft: number
  chartWidth: number
  hollowLeft: number
  hollowRight: number
  centreLeftPercent: number
  centreWidthPercent: number
  gaugeSweep: number
} {
  const maxThickness = RING_THICKNESS + ACTIVE_EXTRA_THICKNESS
  const capClearance = maxThickness / 2 + CAP_PAD
  const outerCenter =
    INNERMOST_RADIUS + Math.max(ringCount - 1, 0) * RING_SPACING
  const outerEdge = outerCenter + capClearance
  const innerRadius = INNERMOST_RADIUS - RING_THICKNESS / 2
  const chartLeft = showsBothGroups ? -outerEdge : -capClearance
  const chartWidth = outerEdge - chartLeft
  const hollowLeft = showsBothGroups ? -innerRadius : -capClearance
  const hollowRight = innerRadius
  return {
    outerEdge,
    chartLeft,
    chartWidth,
    hollowLeft,
    hollowRight,
    centreLeftPercent:
      (((hollowLeft + hollowRight) / 2 - chartLeft) / chartWidth) * 100,
    centreWidthPercent: ((hollowRight - hollowLeft) / chartWidth) * 100,
    gaugeSweep: sweepDegrees(100),
  }
}

type SliceGeometryInput = {
  index: number
  ringCount: number
  assetsPercent: number
  debtPercent: number
  isActive: boolean
  showsBothGroups: boolean
  gaugeSweep: number
}

export type SliceGeometry = {
  radius: number
  thickness: number
  track: string
  debtTrack: string
  debtArc: string
  assetsArc: string
  showsDebtTrack: boolean
  showsDebtArc: boolean
  showsAssetsArc: boolean
}

/** Every arc of one ring, so the chart only maps its slices over this. */
export function sliceGeometry({
  index,
  ringCount,
  assetsPercent,
  debtPercent,
  isActive,
  showsBothGroups,
  gaugeSweep,
}: SliceGeometryInput): SliceGeometry {
  const radius = INNERMOST_RADIUS + (ringCount - 1 - index) * RING_SPACING
  const thickness = isActive
    ? RING_THICKNESS + ACTIVE_EXTRA_THICKNESS
    : RING_THICKNESS
  const assetsSweep = sweepDegrees(assetsPercent)
  const debtSweep = sweepDegrees(debtPercent)
  const common = { radius, startDegrees: START_ANGLE }
  return {
    radius,
    thickness,
    track: arcPath({ ...common, sweep: gaugeSweep }),
    debtTrack: arcPath({
      ...common,
      sweep: gaugeSweep,
      direction: "counterclockwise",
    }),
    debtArc: arcPath({
      ...common,
      sweep: debtSweep,
      direction: showsBothGroups ? "counterclockwise" : "clockwise",
    }),
    assetsArc: arcPath({ ...common, sweep: assetsSweep }),
    showsDebtTrack: showsBothGroups,
    showsDebtArc: debtSweep > 0,
    showsAssetsArc: assetsSweep > 0,
  }
}
