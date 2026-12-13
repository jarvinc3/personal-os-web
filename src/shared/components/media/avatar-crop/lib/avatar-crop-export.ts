import {
  croppedAvatarFileName,
  resolveAvatarOutputSide,
  type CropArea,
} from "./avatar-crop"

type ExportCroppedAvatarInput = {
  /** La imagen ya cargada por el recorte, en su tamaño original. */
  image: HTMLImageElement
  area: CropArea
  /** El nombre de la foto elegida, para devolver el archivo con el mismo. */
  fileName: string
}

function toPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob === null) {
        reject(new Error("No se pudo recortar la imagen."))
        return
      }
      resolve(blob)
    }, "image/png")
  })
}

/**
 * Recorta la foto al cuadro elegido y la devuelve como el PNG que se sube: lo
 * que llega al servidor ya viene recortado.
 */
export async function exportCroppedAvatar({
  image,
  area,
  fileName,
}: ExportCroppedAvatarInput): Promise<File> {
  const side = resolveAvatarOutputSide(area)
  const canvas = document.createElement("canvas")
  canvas.width = side
  canvas.height = side
  const context = canvas.getContext("2d")
  if (context === null) {
    throw new Error("Este navegador no permite recortar la imagen.")
  }
  context.drawImage(
    image,
    area.x,
    area.y,
    area.width,
    area.height,
    0,
    0,
    side,
    side
  )
  const blob = await toPngBlob(canvas)
  return new File([blob], croppedAvatarFileName(fileName), {
    type: "image/png",
  })
}
