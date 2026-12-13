"use client"

import { FileTextIcon } from "lucide-react"

import type { FileLightboxDocumentSlide } from "./file-lightbox-slide"

type FileLightboxDocumentProps = {
  slide: FileLightboxDocumentSlide
}

/** La ficha de un archivo que no es imagen: se lee su nombre, no hay zoom. */
export function FileLightboxDocument({ slide }: FileLightboxDocumentProps) {
  return (
    <div className="mx-4 flex w-full max-w-sm flex-col items-center gap-3 rounded-3xl bg-card p-8 text-card-foreground ring-1 ring-border">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        <FileTextIcon aria-hidden="true" className="size-7" />
      </span>
      <p className="text-center text-sm font-semibold break-words">
        {slide.name}
      </p>
      <p className="text-xs text-muted-foreground">
        {slide.fileLabel} · sin vista previa
      </p>
    </div>
  )
}
