"use client"

import { ZoomInIcon, ZoomOutIcon } from "lucide-react"

import {
  AVATAR_CROP_ZOOM_STEP,
  canZoomAvatar,
  nextAvatarZoom,
} from "./lib/avatar-crop"
import { Button } from "@/src/shared/components/ui/button"

const ZOOM_OUT_STEP = -AVATAR_CROP_ZOOM_STEP

type AvatarCropZoomProps = {
  zoom: number
  disabled: boolean
  onChange: (zoom: number) => void
}

/** Los botones de zoom del recorte, con el porcentaje entre ellos. */
export function AvatarCropZoom({
  zoom,
  disabled,
  onChange,
}: AvatarCropZoomProps) {
  const canZoomOut = canZoomAvatar({ zoom, delta: ZOOM_OUT_STEP })
  const canZoomIn = canZoomAvatar({ zoom, delta: AVATAR_CROP_ZOOM_STEP })

  return (
    <div className="flex items-center justify-center gap-2">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Alejar la foto"
        disabled={!canZoomOut || disabled}
        onClick={() => onChange(nextAvatarZoom({ zoom, delta: ZOOM_OUT_STEP }))}
      >
        <ZoomOutIcon aria-hidden="true" />
      </Button>
      <span className="w-12 text-center text-xs text-muted-foreground tabular-nums">
        {Math.round(zoom * 100)}%
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Ampliar la foto"
        disabled={!canZoomIn || disabled}
        onClick={() =>
          onChange(nextAvatarZoom({ zoom, delta: AVATAR_CROP_ZOOM_STEP }))
        }
      >
        <ZoomInIcon aria-hidden="true" />
      </Button>
    </div>
  )
}
