import { FileUploader } from "@/src/shared/components/forms/file-uploader"

import {
  GALLERY_STORED_LOGO,
  GALLERY_STORED_PHOTO,
  GALLERY_STORED_STATEMENT,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/entradas/file-uploader"
import type { GalleryVariantGroupDemos } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const fileUploaderVariantDemos: GalleryVariantGroupDemos = {
  variant: [
    {
      label: "avatar",
      node: (
        <FileUploader
          variant="avatar"
          hint="PNG, JPG o WEBP · 1 MB"
          maxSizeMB={1}
        />
      ),
    },
    {
      label: "single-image",
      node: (
        <FileUploader
          variant="single-image"
          storedFiles={[GALLERY_STORED_PHOTO]}
        />
      ),
    },
    {
      label: "multi-image",
      node: (
        <FileUploader
          variant="multi-image"
          maxFiles={6}
          storedFiles={[GALLERY_STORED_PHOTO, GALLERY_STORED_LOGO]}
        />
      ),
    },
    {
      label: "files",
      node: (
        <FileUploader
          variant="files"
          accept={["image/*", "application/pdf"]}
          storedFiles={[GALLERY_STORED_STATEMENT]}
        />
      ),
    },
  ],
  states: [
    {
      label: "vacío",
      node: <FileUploader variant="single-image" maxSizeMB={5} />,
    },
    {
      label: "con archivo",
      node: (
        <FileUploader variant="avatar" storedFiles={[GALLERY_STORED_LOGO]} />
      ),
    },
    {
      label: "límite alcanzado",
      node: (
        <FileUploader
          variant="multi-image"
          maxFiles={1}
          storedFiles={[GALLERY_STORED_PHOTO]}
        />
      ),
    },
    {
      label: "deshabilitado",
      node: (
        <FileUploader
          variant="avatar"
          disabled
          storedFiles={[GALLERY_STORED_LOGO]}
        />
      ),
    },
  ],
}
