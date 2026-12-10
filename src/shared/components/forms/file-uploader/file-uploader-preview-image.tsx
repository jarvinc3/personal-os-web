import { cn } from "@/src/shared/lib/utils"
import Image from "next/image"

type FileUploaderPreviewImageProps = {
  src: string
  alt: string
  className?: string
  /** Ancho que ocupa la imagen en la cuadrícula, para el `sizes` de Next. */
  sizes?: string
}

/**
 * La vista previa de una imagen, venga de un archivo elegido o del servidor.
 * Es el único sitio que pinta la miniatura: aquí se engancha el visor de
 * imágenes cuando llegue.
 */
export function FileUploaderPreviewImage({
  src,
  alt,
  className,
  sizes = "(min-width: 640px) 25vw, 50vw",
}: FileUploaderPreviewImageProps) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      unoptimized
      sizes={sizes}
      className={cn("object-cover", className)}
    />
  )
}
