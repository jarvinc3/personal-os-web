"use client"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/src/shared/components/ui/dialog"
import { AvatarCropStep, type AvatarCropPhoto } from "./avatar-crop-step"
import { AVATAR_CROP_ZOOM_MIN } from "./lib/avatar-crop"

export type AvatarCropDialogProps = {
  /** La foto elegida, con su vista previa. `null` deja el recorte cerrado. */
  photo: AvatarCropPhoto | null
  /** Con qué zoom abre; el 1 encaja la foto en el círculo. */
  initialZoom?: number
  onCancel: () => void
  onConfirm: (croppedFile: File) => void
}

function photoKey({ file }: AvatarCropPhoto): string {
  return `${file.name}:${file.size}:${file.lastModified}`
}

/**
 * Encuadre de la foto de avatar antes de subirla: arrastre, pellizco, rueda y
 * zoom con botones. Solo sale de aquí la imagen recortada.
 */
export function AvatarCropDialog({
  photo,
  initialZoom = AVATAR_CROP_ZOOM_MIN,
  onCancel,
  onConfirm,
}: AvatarCropDialogProps) {
  return (
    <Dialog
      open={photo !== null}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          onCancel()
        }
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Encuadra tu foto</DialogTitle>
          <DialogDescription>
            Arrastra la foto y amplíala con el pellizco, la rueda o los botones.
            El círculo es la parte que se va a ver.
          </DialogDescription>
        </DialogHeader>

        {photo === null ? null : (
          <AvatarCropStep
            key={photoKey(photo)}
            photo={photo}
            initialZoom={initialZoom}
            onCancel={onCancel}
            onConfirm={onConfirm}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
