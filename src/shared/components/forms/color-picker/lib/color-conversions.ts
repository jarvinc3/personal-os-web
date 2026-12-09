import { normalizeHexColor } from "@/src/shared/appearance"

export type Rgb = { r: number; g: number; b: number }
export type Hsv = { h: number; s: number; v: number }

export const COLOR_FORMAT = {
  HEX: "hex",
  RGB: "rgb",
  HSL: "hsl",
} as const
export type ColorFormat = (typeof COLOR_FORMAT)[keyof typeof COLOR_FORMAT]
export const COLOR_FORMATS: readonly ColorFormat[] = [
  COLOR_FORMAT.HEX,
  COLOR_FORMAT.RGB,
  COLOR_FORMAT.HSL,
]

const HEX_CHANNEL_OFFSETS = [1, 3, 5]
const FULL_TURN = 360

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/** Matiz, croma y el sector de 60° al que cae el color. */
function sectorOf({
  h,
  c,
}: {
  h: number
  c: number
}): [number, number, number] {
  const turn = (((h % FULL_TURN) + FULL_TURN) % FULL_TURN) / 60
  const second = c * (1 - Math.abs((turn % 2) - 1))

  if (turn < 1) {
    return [c, second, 0]
  }
  if (turn < 2) {
    return [second, c, 0]
  }
  if (turn < 3) {
    return [0, c, second]
  }
  if (turn < 4) {
    return [0, second, c]
  }
  if (turn < 5) {
    return [second, 0, c]
  }
  return [c, 0, second]
}

export function hsvToRgb({ h, s, v }: Hsv): Rgb {
  const saturation = s / 100
  const brightness = v / 100
  const chroma = brightness * saturation
  const base = brightness - chroma
  const [red, green, blue] = sectorOf({ h, c: chroma })

  return {
    r: Math.round((red + base) * 255),
    g: Math.round((green + base) * 255),
    b: Math.round((blue + base) * 255),
  }
}

export function rgbToHsv({ r, g, b }: Rgb): Hsv {
  const red = r / 255
  const green = g / 255
  const blue = b / 255
  const max = Math.max(red, green, blue)
  const min = Math.min(red, green, blue)
  const delta = max - min
  let hue = 0

  if (delta) {
    if (max === red) {
      hue = 60 * (((green - blue) / delta) % 6)
    } else if (max === green) {
      hue = 60 * ((blue - red) / delta + 2)
    } else {
      hue = 60 * ((red - green) / delta + 4)
    }
  }
  if (hue < 0) {
    hue += FULL_TURN
  }

  return {
    h: hue,
    s: max ? (delta / max) * 100 : 0,
    v: max * 100,
  }
}

export function hsvToHsl({ h, s, v }: Hsv): {
  h: number
  s: number
  l: number
} {
  const saturation = s / 100
  const brightness = v / 100
  const lightness = brightness * (1 - saturation / 2)
  const scaled =
    lightness === 0 || lightness === 1
      ? 0
      : (brightness - lightness) / Math.min(lightness, 1 - lightness)

  return {
    h: Math.round(h),
    s: Math.round(scaled * 100),
    l: Math.round(lightness * 100),
  }
}

export function hslToRgb({
  h,
  s,
  l,
}: {
  h: number
  s: number
  l: number
}): Rgb {
  const saturation = s / 100
  const lightness = l / 100
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation
  const base = lightness - chroma / 2
  const [red, green, blue] = sectorOf({ h, c: chroma })

  return {
    r: Math.round((red + base) * 255),
    g: Math.round((green + base) * 255),
    b: Math.round((blue + base) * 255),
  }
}

export function rgbToHex({ r, g, b }: Rgb): string {
  return `#${[r, g, b]
    .map((channel) => channel.toString(16).padStart(2, "0"))
    .join("")}`.toUpperCase()
}

export function hexToRgb(hex: string): Rgb | null {
  const normalized = normalizeHexColor(hex)
  if (!normalized) {
    return null
  }

  const [red, green, blue] = HEX_CHANNEL_OFFSETS.map((offset) =>
    parseInt(normalized.slice(offset, offset + 2), 16)
  )

  return { r: red, g: green, b: blue }
}

const RGB_PATTERN =
  /^rgba?\(\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})/
const HSL_PATTERN =
  /^hsla?\(\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})%?\s*[,\s]\s*(\d{1,3})%?/

/** Acepta `#hex`, `rgb(...)` y `hsl(...)`: es lo que se escribe en el campo. */
export function parseColor(text: string): Rgb | null {
  const candidate = text.trim().toLowerCase()
  const hex = hexToRgb(candidate)
  if (hex) {
    return hex
  }

  const rgb = RGB_PATTERN.exec(candidate)
  if (rgb) {
    return {
      r: clamp(Number(rgb[1]), 0, 255),
      g: clamp(Number(rgb[2]), 0, 255),
      b: clamp(Number(rgb[3]), 0, 255),
    }
  }

  const hsl = HSL_PATTERN.exec(candidate)
  if (hsl) {
    return hslToRgb({
      h: clamp(Number(hsl[1]), 0, FULL_TURN),
      s: clamp(Number(hsl[2]), 0, 100),
      l: clamp(Number(hsl[3]), 0, 100),
    })
  }

  return null
}

export function formatColor({
  rgb,
  hsv,
  format,
}: {
  rgb: Rgb
  hsv: Hsv
  format: ColorFormat
}): string {
  if (format === COLOR_FORMAT.RGB) {
    return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`
  }
  if (format === COLOR_FORMAT.HSL) {
    const hsl = hsvToHsl(hsv)

    return `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`
  }
  return rgbToHex(rgb)
}

export function hsvFromHex(hex: string): Hsv {
  const rgb = hexToRgb(hex)
  if (!rgb) {
    throw new Error(`Color hexadecimal inválido: ${hex}`)
  }

  return rgbToHsv(rgb)
}

/** Color del matiz puro: pinta la barra y el indicador de la saturación. */
export function hueColor(hue: number): Rgb {
  return hsvToRgb({ h: hue, s: 100, v: 100 })
}
