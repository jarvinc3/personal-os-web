import { useState } from "react"
import { CropIcon } from "lucide-react"

import { FileUploader } from "@/src/shared/components/forms/file-uploader"
import {
  AvatarCropDialog,
  type AvatarCropPhoto,
} from "@/src/shared/components/media/avatar-crop"
import { Button } from "@/src/shared/components/ui/button"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

/** Retrato de ejemplo: SVG en línea, sin red ni archivos del usuario. */
const PORTRAIT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420"><rect width="640" height="420" fill="#e6e2d3"/><rect y="300" width="640" height="120" fill="#b9c6b0"/><circle cx="250" cy="170" r="88" fill="#d8a97a"/><rect x="150" y="270" width="200" height="150" rx="80" fill="#0f766e"/><circle cx="470" cy="150" r="60" fill="#f0c27b"/><rect x="400" y="230" width="140" height="190" rx="60" fill="#9c6b4f"/></svg>`

export const GALLERY_PORTRAIT_URL = `data:image/svg+xml,${encodeURIComponent(PORTRAIT_SVG)}`

function portraitFile(): File {
  return new File([PORTRAIT_SVG], "retrato.svg", { type: "image/svg+xml" })
}

type AvatarCropDemoProps = {
  initialZoom?: number
}

/** El recorte real, abierto con la foto de ejemplo y con su resultado. */
function AvatarCropDemo({ initialZoom }: AvatarCropDemoProps) {
  const [photo, setPhoto] = useState<AvatarCropPhoto | null>(null)
  const [croppedUrl, setCroppedUrl] = useState<string | null>(null)

  function clearPhoto(): void {
    if (photo !== null) {
      URL.revokeObjectURL(photo.url)
    }
    setPhoto(null)
  }

  return (
    <div className="flex flex-col items-start gap-3">
      <Button
        variant="outline"
        onClick={() => {
          const file = portraitFile()
          setPhoto({ file, url: URL.createObjectURL(file) })
        }}
      >
        <CropIcon aria-hidden="true" />
        Encuadrar la foto
      </Button>

      {croppedUrl === null ? null : (
        <span
          role="img"
          aria-label="La foto recortada"
          className="size-24 rounded-full bg-cover bg-center ring-1 ring-border"
          style={{ backgroundImage: `url("${croppedUrl}")` }}
        />
      )}

      <AvatarCropDialog
        photo={photo}
        initialZoom={initialZoom}
        onCancel={clearPhoto}
        onConfirm={(cropped) => {
          clearPhoto()
          setCroppedUrl(URL.createObjectURL(cropped))
        }}
      />
    </div>
  )
}

/** La marca con la foto que había, para ver qué deja confirmar y cancelar. */
function AvatarPhoto({ caption }: { caption: string }) {
  return (
    <div className="flex max-w-xs flex-col items-center gap-2">
      <FileUploader
        variant="avatar"
        maxSizeMB={1}
        hint="PNG, JPG o WEBP · 1 MB"
        storedFiles={[
          { name: "retrato.svg", url: GALLERY_PORTRAIT_URL, category: "image" },
        ]}
        onRemoveStored={() => {}}
      />
      <p className="text-center text-xs text-muted-foreground">{caption}</p>
    </div>
  )
}

export const avatarCropDemos: readonly GalleryDemoItem[] = [
  {
    label: "La foto elegida, antes de subirla",
    code: `
<AvatarCropDialog
  photo={photo}
  onCancel={() => setPhoto(null)}
  onConfirm={(cropped) => upload(cropped)}
/>
`,
    node: <AvatarCropDemo />,
  },
  {
    label: "Desde la variante avatar del FileUploader",
    code: `
<FileUploader
  variant="avatar"
  maxSizeMB={1}
  hint="PNG, JPG o WEBP · 1 MB"
  upload={upload}
/>
`,
    node: (
      <div className="max-w-xs">
        <FileUploader
          variant="avatar"
          maxSizeMB={1}
          hint="PNG, JPG o WEBP · 1 MB"
        />
      </div>
    ),
  },
]

export const avatarCropVariantDemos: GalleryVariantGroupDemos = {
  controls: [
    {
      label: "arrastre, pellizco y rueda",
      node: <AvatarCropDemo />,
    },
    {
      label: "botones de alejar y ampliar",
      node: <AvatarCropDemo initialZoom={2} />,
    },
  ],
  zoom: [
    { label: "100%", node: <AvatarCropDemo initialZoom={1} /> },
    { label: "300%", node: <AvatarCropDemo initialZoom={3} /> },
  ],
  states: [
    { label: "abierto", node: <AvatarCropDemo /> },
    {
      label: "con zoom",
      node: <AvatarCropDemo initialZoom={2.5} />,
    },
    {
      label: "confirmado",
      node: <AvatarPhoto caption="La foto recortada es la que se sube." />,
    },
    {
      label: "cancelado",
      node: <AvatarPhoto caption="Cancelar conserva esta foto." />,
    },
  ],
}
