"use client"

import { useRef } from "react"

import { FileUploaderFilesView } from "./file-uploader-files-view"
import { FileUploaderImagesView } from "./file-uploader-images-view"
import { FileUploaderNotice } from "./file-uploader-notice"
import { FileUploaderSingleField } from "./file-uploader-single-field"
import type { FileUploaderProps } from "./file-uploader.types"
import { describeAccept } from "./lib/file-uploader-categories"
import { fileUploaderLightboxItems } from "./lib/file-uploader-lightbox"
import { useFileUploaderField } from "@/src/shared/components/forms/file-uploader/hooks/use-file-uploader-field"
import { AvatarCropDialog } from "@/src/shared/components/media/avatar-crop"
import { FileLightbox } from "@/src/shared/components/media/file-lightbox"
import { cn } from "@/src/shared/lib/utils"

const HINT_CLASS = "mt-3 text-xs text-muted-foreground"

function hintFor({
  accept,
  maxSizeMB,
  limit,
}: {
  accept: readonly string[]
  maxSizeMB: number
  limit: number
}): string {
  const parts = [describeAccept(accept), `máx. ${maxSizeMB} MB`]
  if (limit > 1) {
    parts.push(`hasta ${limit}`)
  }
  return parts.join(" · ")
}

/**
 * Zona de subida de la web: elige con el teclado, el toque o el arrastre, pinta
 * la vista previa y deja quitar cada archivo. La subida la entrega quien lo usa.
 */
export function FileUploader({
  label,
  hint,
  capture,
  className,
  ...fieldProps
}: FileUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const field = useFileUploaderField({ ...fieldProps, inputRef })
  const singleVariant =
    field.variant === "avatar" || field.variant === "single-image"
      ? field.variant
      : null
  const disabled = fieldProps.disabled ?? false
  const hintText =
    hint ??
    hintFor({
      accept: field.config.accept,
      maxSizeMB: field.config.maxSizeMB,
      limit: field.config.maxFiles,
    })

  return (
    <div className={cn("w-full", className)}>
      {label ? <p className="mb-2.5 text-sm font-semibold">{label}</p> : null}

      <input
        ref={inputRef}
        type="file"
        className="hidden"
        multiple={field.config.isMultiple}
        accept={field.config.accept.join(",")}
        capture={capture}
        disabled={fieldProps.disabled}
        onChange={field.handleInputChange}
        aria-label={label ?? "Subir archivo"}
      />

      <div {...field.dropHandlers} className="relative">
        {singleVariant === null ? null : (
          <FileUploaderSingleField
            variant={singleVariant}
            entry={field.currentEntry}
            limit={field.config.maxFiles}
            isDragging={field.isDragging}
            disabled={disabled}
            canRemove={field.canRemoveCurrent}
            onPick={field.openPicker}
            onRemove={field.removeCurrent}
            onPreview={field.openPreview}
          />
        )}

        {field.variant === "multi-image" ? (
          <FileUploaderImagesView
            entries={field.entries}
            limit={field.config.maxFiles}
            isDragging={field.isDragging}
            disabled={disabled}
            onPick={field.openPicker}
            onRemove={field.removeEntry}
            onPreview={field.openPreview}
            canRemoveEntry={field.canRemoveEntry}
          />
        ) : null}

        {field.variant === "files" ? (
          <FileUploaderFilesView
            entries={field.entries}
            limit={field.config.maxFiles}
            maxSizeMB={field.config.maxSizeMB}
            isDragging={field.isDragging}
            disabled={disabled}
            onPick={field.openPicker}
            onRemove={field.removeEntry}
            onPreview={field.openPreview}
            canRemoveEntry={field.canRemoveEntry}
          />
        ) : null}
      </div>

      {field.notice === null ? null : (
        <div className="mt-3">
          <FileUploaderNotice
            message={field.notice}
            onDismiss={field.dismissNotice}
          />
        </div>
      )}

      <FileLightbox
        items={fileUploaderLightboxItems(field.entries)}
        openId={field.previewId}
        onClose={field.closePreview}
      />

      <p
        className={cn(
          HINT_CLASS,
          field.variant === "avatar" ? "text-center" : undefined
        )}
      >
        {hintText}
      </p>

      {field.variant === "avatar" ? (
        <AvatarCropDialog
          photo={field.pendingPhoto}
          onCancel={field.cancelCrop}
          onConfirm={field.confirmCrop}
        />
      ) : null}
    </div>
  )
}
