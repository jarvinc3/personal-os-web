import type { FileUploaderCategory } from "./file-uploader.types"
import { cn } from "@/src/shared/lib/utils"
import {
  AudioLinesIcon,
  FileIcon,
  FileTextIcon,
  ImageIcon,
  VideoIcon,
  type LucideIcon,
} from "lucide-react"

const CATEGORY_ICONS = {
  image: ImageIcon,
  video: VideoIcon,
  audio: AudioLinesIcon,
  pdf: FileTextIcon,
  document: FileTextIcon,
  other: FileIcon,
} satisfies Record<FileUploaderCategory, LucideIcon>

const CATEGORY_TINTS = {
  image: "bg-info/10 text-info",
  video: "bg-primary/10 text-primary",
  audio: "bg-warning/10 text-warning",
  pdf: "bg-destructive/10 text-destructive",
  document: "bg-success/10 text-success",
  other: "bg-muted text-muted-foreground",
} satisfies Record<FileUploaderCategory, string>

const CATEGORY_LABELS = {
  image: "Imagen",
  video: "Video",
  audio: "Audio",
  pdf: "PDF",
  document: "Documento",
  other: "Archivo",
} satisfies Record<FileUploaderCategory, string>

export function fileUploaderCategoryLabel(
  category: FileUploaderCategory
): string {
  return CATEGORY_LABELS[category]
}

export function fileUploaderCategoryIcon(
  category: FileUploaderCategory
): LucideIcon {
  return CATEGORY_ICONS[category]
}

type CategoryIconProps = {
  category: FileUploaderCategory
  className?: string
  iconClassName?: string
}

/** El recuadro tenue con el icono del tipo, cuando no hay imagen que mostrar. */
export function FileUploaderCategoryIcon({
  category,
  className,
  iconClassName,
}: CategoryIconProps) {
  const Icon = CATEGORY_ICONS[category]
  return (
    <span
      aria-hidden
      className={cn(
        "flex h-full w-full items-center justify-center",
        CATEGORY_TINTS[category],
        className
      )}
    >
      <Icon className={cn("size-8", iconClassName)} />
    </span>
  )
}

/** La franja tenue de la fila: icono del tipo en su recuadro redondeado. */
export function FileUploaderCategoryBadge({
  category,
  className,
}: CategoryIconProps) {
  const Icon = CATEGORY_ICONS[category]
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-xl",
        CATEGORY_TINTS[category],
        className
      )}
    >
      <Icon className="size-5" />
    </span>
  )
}
