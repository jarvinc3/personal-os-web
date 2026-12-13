/** Lado máximo de la foto recortada: un avatar no necesita más píxeles. */
export const AVATAR_CROP_OUTPUT_SIZE = 512

/** El zoom 1 deja la foto encajada en el círculo; 3 es el máximo del pellizco. */
export const AVATAR_CROP_ZOOM_MIN = 1
export const AVATAR_CROP_ZOOM_MAX = 3
export const AVATAR_CROP_ZOOM_STEP = 0.5

const FALLBACK_CROP_STEM = "avatar"
const CROP_OUTPUT_EXTENSION = "png"

/** El área recortada, en píxeles de la foto original. */
export type CropArea = {
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
}

/** El zoom siempre queda dentro de los límites, aun con un pellizco sin tope. */
export function clampAvatarZoom(zoom: number): number {
  if (!Number.isFinite(zoom)) {
    return AVATAR_CROP_ZOOM_MIN
  }
  return Math.min(Math.max(zoom, AVATAR_CROP_ZOOM_MIN), AVATAR_CROP_ZOOM_MAX)
}

/** El zoom siguiente, que puede ser el mismo si ya está en el límite. */
export function nextAvatarZoom({
  zoom,
  delta,
}: {
  zoom: number
  delta: number
}): number {
  return clampAvatarZoom(zoom + delta)
}

/** Si el control de zoom puede mover la foto hacia ese lado. */
export function canZoomAvatar({
  zoom,
  delta,
}: {
  zoom: number
  delta: number
}): boolean {
  return nextAvatarZoom({ zoom, delta }) !== clampAvatarZoom(zoom)
}

/**
 * El lado del cuadrado que se dibuja: el menor del área recortada, sin ampliar
 * una foto pequeña y sin pasar del tamaño de un avatar.
 */
export function resolveAvatarOutputSide(area: CropArea): number {
  const smallest = Math.min(area.width, area.height)
  if (!Number.isFinite(smallest) || smallest < 1) {
    throw new Error(
      `Área de recorte inválida: ${area.width}x${area.height} px.`
    )
  }
  return Math.min(Math.floor(smallest), AVATAR_CROP_OUTPUT_SIZE)
}

/**
 * El nombre del archivo recortado: el mismo, en PNG y sin la ruta de origen.
 * Sin nombre útil, se llama «avatar».
 */
export function croppedAvatarFileName(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? ""
  const withoutExtension = base.replace(/\.[^.]+$/, "").trim()
  const stem =
    withoutExtension === "" || withoutExtension.startsWith(".")
      ? FALLBACK_CROP_STEM
      : withoutExtension
  return `${stem}.${CROP_OUTPUT_EXTENSION}`
}
