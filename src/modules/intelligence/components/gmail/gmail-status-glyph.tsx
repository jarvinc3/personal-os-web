import type { GmailStatus } from "@/src/modules/intelligence/lib/gmail/gmail-status"
import { cn } from "@/src/shared/lib/utils"
import { AlertCircle, CheckCircle2, LoaderCircle } from "lucide-react"

type GmailStatusGlyphProps = {
  status: GmailStatus
  className?: string
}

/** El icono del estado; el color lo pone quien lo contiene. */
export function GmailStatusGlyph({ status, className }: GmailStatusGlyphProps) {
  if (status.tone === "warning") {
    return <AlertCircle className={className} aria-hidden="true" />
  }
  if (status.state === "syncing" || status.state === "classifying") {
    return (
      <LoaderCircle
        className={cn("animate-spin", className)}
        aria-hidden="true"
      />
    )
  }
  return <CheckCircle2 className={className} aria-hidden="true" />
}
