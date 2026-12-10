import type { FileUploaderStoredFile } from "@/src/shared/components/forms/file-uploader"

type StoredLogoInput = {
  logoUrl: string | null | undefined
  /** Nombre de la entidad: es el texto alternativo de la imagen. */
  name: string
}

/** El logo que una entidad ya tiene, como elemento de la zona de subida. */
export function storedLogoFiles({
  logoUrl,
  name,
}: StoredLogoInput): readonly FileUploaderStoredFile[] {
  if (!logoUrl) {
    return []
  }
  return [
    {
      name: name.trim() || "Logo",
      url: logoUrl,
      category: "image",
    },
  ]
}
