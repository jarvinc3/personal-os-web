"use client"

import { useRef, useState } from "react"
import Cropper, { type Point } from "react-easy-crop"
import { CheckIcon, XIcon } from "lucide-react"

import {
  AVATAR_CROP_ZOOM_MAX,
  AVATAR_CROP_ZOOM_MIN,
  AVATAR_CROP_ZOOM_STEP,
  clampAvatarZoom,
  type CropArea,
} from "./lib/avatar-crop"
import { exportCroppedAvatar } from "./lib/avatar-crop-export"
import { AvatarCropZoom } from "./avatar-crop-zoom"
import { Button } from "@/src/shared/components/ui/button"

/** La foto elegida con la URL de su vista previa, que libera quien la elige. */
export type AvatarCropPhoto = {
  readonly file: File
  readonly url: string
}

const START_CROP: Point = { x: 0, y: 0 }
const IMAGE_NOT_READY = "La foto todavía no está lista."

type AvatarCropStepProps = {
  photo: AvatarCropPhoto
  initialZoom: number
  onCancel: () => void
  onConfirm: (croppedFile: File) => void
}

function failureMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "No se pudo recortar la imagen."
}

/**
 * El recorte en sí: la foto dentro del círculo, el zoom y los botones. Se monta
 * por cada foto elegida, así que el encuadre nace limpio cada vez.
 */
export function AvatarCropStep({
  photo,
  initialZoom,
  onCancel,
  onConfirm,
}: AvatarCropStepProps) {
  const [crop, setCrop] = useState<Point>(START_CROP)
  const [zoom, setZoom] = useState(clampAvatarZoom(initialZoom))
  const [area, setArea] = useState<CropArea | null>(null)
  const [isExporting, setIsExporting] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)
  const imageRef = useRef<HTMLImageElement | null>(null)

  async function confirmCrop(): Promise<void> {
    const image = imageRef.current
    if (image === null || area === null) {
      setFailure(IMAGE_NOT_READY)
      return
    }
    setIsExporting(true)
    setFailure(null)
    try {
      const croppedAvatar = await exportCroppedAvatar({
        image,
        area,
        fileName: photo.file.name,
      })
      onConfirm(croppedAvatar)
    } catch (error) {
      setFailure(failureMessage(error))
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="relative h-72 w-full overflow-hidden rounded-2xl bg-muted sm:h-80">
        <Cropper
          image={photo.url}
          crop={crop}
          zoom={zoom}
          aspect={1}
          cropShape="round"
          showGrid={false}
          minZoom={AVATAR_CROP_ZOOM_MIN}
          maxZoom={AVATAR_CROP_ZOOM_MAX}
          zoomSpeed={AVATAR_CROP_ZOOM_STEP}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={(_croppedArea, croppedAreaPixels) =>
            setArea(croppedAreaPixels)
          }
          setImageRef={(ref) => {
            imageRef.current = ref.current
          }}
        />
      </div>

      <AvatarCropZoom zoom={zoom} disabled={isExporting} onChange={setZoom} />

      {failure === null ? null : (
        <p className="text-sm text-destructive" role="alert">
          {failure}
        </p>
      )}

      <div className="flex items-center justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={isExporting}
          onClick={onCancel}
        >
          <XIcon aria-hidden="true" />
          Cancelar
        </Button>
        <Button
          type="button"
          disabled={area === null || isExporting}
          onClick={() => void confirmCrop()}
        >
          <CheckIcon aria-hidden="true" />
          Usar foto
        </Button>
      </div>
    </div>
  )
}
