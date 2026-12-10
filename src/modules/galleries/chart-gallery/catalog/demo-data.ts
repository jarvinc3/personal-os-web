import type {
  BarDatum,
  ChartDatum,
  GridItem,
  ProgressItem,
  RadialCategory,
  RidgeRow,
} from "@/src/shared/components/charts/shared/types"

export const PALETTE = {
  blue: "#378ADD",
  orange: "#eb6834",
  aqua: "#1baf7a",
  yellow: "#eda100",
  magenta: "#e87ba4",
  green: "#008300",
  violet: "#6250d6",
  red: "#e34948",
  gray: "#888780",
  sky: "#6f9cf0",
  mint: "#12c98a",
} as const

export const PAL8 = [
  PALETTE.orange,
  PALETTE.red,
  PALETTE.violet,
  PALETTE.blue,
  PALETTE.aqua,
  PALETTE.yellow,
  PALETTE.magenta,
  PALETTE.green,
]

const random = (seed: number) => {
  const value = Math.sin(seed) * 43758.5453
  return value - Math.floor(value)
}

export const vary = (base: number, seed: number, version: number) =>
  version === 0
    ? base
    : Math.round(20 + random(version * 12.9898 + seed * 78.233) * 75)

export const scaleVary = (base: number, seed: number, version: number) =>
  version === 0
    ? base
    : base * (0.6 + random(version * 12.9898 + seed * 78.233) * 0.8)

export const dec = (value: number) => Number(value.toFixed(2))

export const jit = (base: number, seed: number, version: number) =>
  Math.max(1, Math.round(scaleVary(base, seed, version)))

export const jitArr = (base: number[], seed: number, version: number) =>
  base.map((value, index) => jit(value, seed + index, version))

export const withVal = (items: ChartDatum[], version: number): ChartDatum[] =>
  items.map((item, index) => ({
    ...item,
    value: jit(item.value, index, version),
  }))

export const wafFill = (version: number) =>
  version === 0 ? 14 : Math.round(3 + random(version * 12.9898 + 3) * 21)

export const DAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"]
export const MONTHS = ["Ene", "Feb", "Mar", "Abr", "May", "Jun"]
export const MESES12 = [
  "Ene",
  "Feb",
  "Mar",
  "Abr",
  "May",
  "Jun",
  "Jul",
  "Ago",
  "Sep",
  "Oct",
  "Nov",
  "Dic",
]
export const HOURS12 = [
  "0h",
  "2h",
  "4h",
  "6h",
  "8h",
  "10h",
  "12h",
  "14h",
  "16h",
  "18h",
  "20h",
  "22h",
]
export const SEMANAS = ["Sem 1", "Sem 2", "Sem 3", "Sem 4", "Sem 5"]
export const ANIOS = ["2024", "2025", "2026"]
export const ROWS7 = ["L", "M", "X", "J", "V", "S", "D"]
export const COLS12 = Array.from({ length: 12 }, (_, index) => `${index + 1}`)
export const ROWS4 = ["A", "B", "C", "D"]
export const COLS6 = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"]

export const BAR_VALUE = [420, 210, 540, 330, 250, 600, 360]
export const BAR_EXTRA = [140, 100, 190, 110, 130, 200, 120]
export const MONTH_VALUE = [320, 280, 410, 360, 450, 390]

export const EMO8: ChartDatum[] = [
  { label: "Happiness", value: 12, color: PALETTE.orange },
  { label: "Awe", value: 10, color: PALETTE.red },
  { label: "Admiration", value: 5, color: PALETTE.violet },
  { label: "Surprise", value: 12, color: PALETTE.blue },
  { label: "Sadness", value: 6, color: PALETTE.aqua },
  { label: "Fear", value: 4, color: PALETTE.yellow },
  { label: "Anger", value: 2, color: PALETTE.magenta },
  { label: "Anticipation", value: 5, color: PALETTE.green },
]

export const EMO6: ChartDatum[] = [
  { label: "Alegría", value: 10, color: PALETTE.orange },
  { label: "Confianza", value: 8, color: PALETTE.aqua },
  { label: "Miedo", value: 4, color: PALETTE.violet },
  { label: "Sorpresa", value: 9, color: PALETTE.blue },
  { label: "Tristeza", value: 6, color: PALETTE.yellow },
  { label: "Enojo", value: 3, color: PALETTE.red },
]

export const DONUT: ChartDatum[] = [
  { label: "Trabajo", value: 45, color: PALETTE.blue },
  { label: "Ocio", value: 25, color: PALETTE.aqua },
  { label: "Sueño", value: 20, color: PALETTE.violet },
  { label: "Otros", value: 10, color: PALETTE.yellow },
]

export const CHANNELS5: ChartDatum[] = [
  { label: "Web", value: 120, color: PALETTE.blue },
  { label: "App", value: 90, color: PALETTE.aqua },
  { label: "Tienda", value: 60, color: PALETTE.orange },
  { label: "Redes", value: 40, color: PALETTE.violet },
  { label: "Email", value: 25, color: PALETTE.yellow },
]

export const PROG4: ProgressItem[] = [
  { label: "Video", value: 2.4, color: PALETTE.red },
  { label: "Redes sociales", value: 1.2, color: PALETTE.violet },
  { label: "Audio", value: 0.8, color: PALETTE.aqua },
  { label: "Mensajería", value: 0.6, color: PALETTE.blue },
]

export const PROG3: ProgressItem[] = [
  { label: "Ventas", value: 3.2, color: PALETTE.blue },
  { label: "Soporte", value: 1.6, color: PALETTE.aqua },
  { label: "Otros", value: 0.9, color: PALETTE.yellow },
]

export const ZONES3 = [
  { to: 40, color: PALETTE.red, label: "Zona baja" },
  { to: 70, color: PALETTE.yellow, label: "Zona media" },
  { to: 100, color: PALETTE.aqua, label: "Zona alta" },
]

const RAD_BASE = [
  { label: "Supermarket", segs: [120, 70, 30] },
  { label: "Combini", segs: [160, 110, 60] },
  { label: "Online", segs: [200, 150, 90] },
  { label: "Marché", segs: [60, 130, 40] },
]

export const RAD_COLORS = ["#e9c2a2", "#f0735a", "#f2e05a"]

export const RAD_LEGEND = [
  { label: "Vegetables", color: RAD_COLORS[0] },
  { label: "Fruits", color: RAD_COLORS[1] },
  { label: "Meat", color: RAD_COLORS[2] },
]

export const radialCats = (version: number): RadialCategory[] =>
  RAD_BASE.map((category, categoryIndex) => ({
    label: category.label,
    segments: category.segs.map((value, segmentIndex) => ({
      label: RAD_LEGEND[segmentIndex]!.label,
      value: jit(value, categoryIndex * 3 + segmentIndex, version),
      color: RAD_COLORS[segmentIndex],
    })),
  }))

export const radialSimple = (version: number): RadialCategory[] =>
  [
    { label: "Supermarket", value: 120 },
    { label: "Combini", value: 160 },
    { label: "Online", value: 200 },
  ].map((category, index) => ({
    label: category.label,
    segments: [
      {
        label: "Ventas",
        value: jit(category.value, 40 + index, version),
        color: PALETTE.aqua,
      },
    ],
  }))

export const GRID_BASE: GridItem[] = [
  { label: "Supermarket", value: 120, max: 200, color: PALETTE.orange },
  { label: "Combini", value: 160, max: 200, color: PALETTE.aqua },
  { label: "Online", value: 200, max: 200, color: PALETTE.violet },
  { label: "Marché", value: 90, max: 200, color: PALETTE.blue },
  { label: "Tienda", value: 140, max: 200, color: PALETTE.red },
  { label: "Mayoreo", value: 170, max: 200, color: PALETTE.yellow },
]

export const DAY_HOURS = [6, 9, 12, 16, 22, 30, 24, 18, 14, 10, 8, 5]
export const WEEK_NOW = [40, 55, 48, 70, 62, 80, 66]
export const WEEK_PREV = [35, 50, 52, 58, 60, 66, 58]
export const CHANNEL_MONTHS = [
  { label: "Web", base: [120, 130, 150, 140, 165, 180] },
  { label: "App", base: [80, 95, 100, 120, 130, 150] },
  { label: "Tienda", base: [40, 45, 52, 60, 58, 70] },
]
export const YEARS3_MONTHS = [
  {
    label: "2024",
    base: [150, 160, 170, 165, 180, 190, 200, 210, 205, 220, 240, 260],
    color: PALETTE.gray,
  },
  {
    label: "2025",
    base: [170, 175, 190, 200, 210, 220, 230, 240, 250, 255, 270, 290],
    color: PALETTE.blue,
  },
  {
    label: "2026",
    base: [200, 210, 225, 240, 250, 265, 280, 290, 300, 310, 325, 340],
    color: PALETTE.aqua,
  },
]
export const DAY_SECTORS = [5, 8, 6, 9, 11, 4, 7]
export const MONTH_SECTORS = [4, 6, 8, 10, 12, 9, 7, 5, 8, 11, 6, 4]
export const SKILLS4 = ["Diseño", "Código", "Datos", "Comunicación"]
export const TEAM5 = ["Ventas", "Soporte", "Producto", "Marketing", "Ops"]
export const GOALS5: ProgressItem[] = [
  { label: "Ventas", value: 72, color: PALETTE.blue },
  { label: "Retención", value: 55, color: PALETTE.aqua },
  { label: "Leads", value: 88, color: PALETTE.violet },
  { label: "Contenido", value: 40, color: PALETTE.orange },
  { label: "NPS", value: 64, color: PALETTE.yellow },
]

export const CATS = ["Video", "Redes", "Audio", "Mensajería", "Juegos"]
export const CAT_VALUE = [240, 120, 80, 60, 150]
export const CAT_EXTRA = [60, 40, 30, 20, 50]

export const genMat = ({
  rows,
  cols,
  version,
  seed,
}: {
  rows: string[]
  cols: string[]
  version: number
  seed: number
}) =>
  rows.map((_, rowIndex) =>
    cols.map((_, columnIndex) =>
      dec(
        Math.abs(
          Math.sin(rowIndex * 7 + columnIndex * 3 + seed + version * 1.7)
        )
      )
    )
  )

export const MONTHS12_DATA = (version: number): ChartDatum[] =>
  MESES12.map((label, index) => ({
    label,
    value: jit(MONTH_SECTORS[index]!, index, version),
    color: PAL8[index % PAL8.length],
  }))

export const ridgeRows = (version: number, labels: string[]): RidgeRow[] =>
  labels.map((label, index) => ({
    label,
    color: [
      PALETTE.blue,
      PALETTE.aqua,
      PALETTE.yellow,
      PALETTE.orange,
      PALETTE.violet,
    ][index % 5],
    values: Array.from({ length: 41 }, (_, pointIndex) => {
      const point = pointIndex * 0.3
      const value =
        (0.5 + 0.5 * Math.sin(point * 3 + (index + version * 0.5) * 0.9)) *
        (0.55 + 0.45 * Math.cos(point * 1.7 + (index + version * 0.5) * 1.7))
      return dec(Math.min(1, Math.max(0, value)))
    }),
  }))

export const barData = (version: number): BarDatum[] =>
  DAYS.map((label, index) => ({
    label,
    value: jit(BAR_VALUE[index]!, index, version),
    extra: jit(BAR_EXTRA[index]!, index + 9, version),
  }))

export const monthBars = (version: number): BarDatum[] =>
  MONTHS.map((label, index) => ({
    label,
    value: jit(MONTH_VALUE[index]!, index, version),
  }))

export const categoryBars = (version: number, withExtra = false): BarDatum[] =>
  CATS.map((label, index) => ({
    label,
    value: jit(CAT_VALUE[index]!, index, version),
    extra: withExtra ? jit(CAT_EXTRA[index]!, index + 9, version) : undefined,
  }))
