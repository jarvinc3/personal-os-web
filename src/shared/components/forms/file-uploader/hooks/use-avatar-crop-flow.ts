"use client"

import { useCallback, useState } from "react"

import { rejectionForFile } from "@/src/shared/components/forms/file-uploader/lib/file-uploader-selection"
import type {
  FileUploaderConfig,
  FileUploaderVariant,
} from "@/src/shared/components/forms/file-uploader/file-uploader.types"
import type { AvatarCropPhoto } from "@/src/shared/components/media/avatar-crop"

type AvatarCropFlowInput = {
  variant: FileUploaderVariant
  config: FileUploaderConfig
  addFiles: (files: readonly File[]) => void
  reject: (message: string, file: File) => void
}

type AvatarCropFlow = {
  /** Los archivos de la lista; en `avatar`, la foto espera al encuadre. */
  addFiles: (files: readonly File[]) => void
  /** La foto elegida para el avatar, esperando a que la encuadren. */
  pendingPhoto: AvatarCropPhoto | null
  confirmCrop: (croppedPhoto: File) => void
  cancelCrop: () => void
}

/** La vista previa del recorte vive mientras el encuadre está abierto. */
function releasePendingPhoto(photo: AvatarCropPhoto | null): void {
  if (photo !== null) {
    URL.revokeObjectURL(photo.url)
  }
}

/**
 * En la variante `avatar` la foto no entra a la lista sola: se guarda hasta que
 * la encuadran, la imagen recortada es la que se sube y «Cancelar» la descarta.
 * En las demás variantes los archivos pasan de largo.
 */
export function useAvatarCropFlow({
  variant,
  config,
  addFiles,
  reject,
}: AvatarCropFlowInput): AvatarCropFlow {
  const [pendingPhoto, setPendingPhoto] = useState<AvatarCropPhoto | null>(null)
  const isAvatar = variant === "avatar"

  const addFilesOrHoldPhoto = useCallback(
    (files: readonly File[]) => {
      const photo = files[0]
      if (!isAvatar || photo === undefined) {
        addFiles(files)
        return
      }
      const rejection = rejectionForFile({ file: photo, config })
      if (rejection !== null) {
        reject(rejection, photo)
        return
      }
      releasePendingPhoto(pendingPhoto)
      setPendingPhoto({ file: photo, url: URL.createObjectURL(photo) })
    },
    [addFiles, config, isAvatar, pendingPhoto, reject]
  )

  function confirmCrop(croppedPhoto: File): void {
    releasePendingPhoto(pendingPhoto)
    setPendingPhoto(null)
    addFiles([croppedPhoto])
  }

  function cancelCrop(): void {
    releasePendingPhoto(pendingPhoto)
    setPendingPhoto(null)
  }

  return {
    addFiles: addFilesOrHoldPhoto,
    pendingPhoto,
    confirmCrop,
    cancelCrop,
  }
}
