import { FileUploader } from "@/src/shared/components/forms/file-uploader"

import type { GalleryDemoItem } from "@/src/modules/galleries/ui-gallery/catalog/types"

/** Marca y foto de ejemplo: SVG en línea, sin red ni archivos del usuario. */
export const GALLERY_LOGO_URL =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%230f766e'/%3E%3Ccircle cx='32' cy='26' r='10' fill='%23ffffff'/%3E%3Crect x='14' y='40' width='36' height='8' rx='4' fill='%23ffffff'/%3E%3C/svg%3E"

export const GALLERY_STORED_LOGO = {
  name: "logo.png",
  url: GALLERY_LOGO_URL,
  category: "image",
} as const

export const GALLERY_STORED_PHOTO = {
  name: "portada.png",
  url: GALLERY_LOGO_URL,
  category: "image",
} as const

export const GALLERY_STORED_STATEMENT = {
  name: "estado-de-cuenta.pdf",
  url: "https://example.com/estado-de-cuenta.pdf",
  size: 2_411_724,
} as const

export const fileUploaderDemos: readonly GalleryDemoItem[] = [
  {
    label: "La marca de una institución",
    code: `
<FileUploader
  variant="avatar"
  label="Logo propio"
  maxSizeMB={1}
  storedFiles={[{ name: "logo.png", url: LOGO_URL, category: "image" }]}
  onRemoveStored={(file) => removeLogo(file)}
  hint="PNG, JPG o WEBP · 1 MB"
/>
`,
    node: (
      <div className="max-w-xs">
        <FileUploader
          variant="avatar"
          label="Logo propio"
          maxSizeMB={1}
          storedFiles={[GALLERY_STORED_LOGO]}
          onRemoveStored={() => {}}
          hint="PNG, JPG o WEBP · 1 MB"
        />
      </div>
    ),
  },
  {
    label: "Adjuntos con su estado",
    code: `
<FileUploader
  variant="files"
  accept={["image/*", "application/pdf"]}
  maxFiles={4}
  storedFiles={[
    { name: "portada.png", url: LOGO_URL, category: "image" },
    { name: "estado-de-cuenta.pdf", url: PDF_URL, size: 2411724 },
  ]}
  onRemoveStored={(file) => removeFile(file)}
/>
`,
    node: (
      <FileUploader
        variant="files"
        accept={["image/*", "application/pdf"]}
        maxFiles={4}
        storedFiles={[GALLERY_STORED_PHOTO, GALLERY_STORED_STATEMENT]}
        onRemoveStored={() => {}}
      />
    ),
  },
]
