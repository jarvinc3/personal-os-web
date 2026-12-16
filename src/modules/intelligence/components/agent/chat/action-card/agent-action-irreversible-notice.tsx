"use client"

import { TriangleAlertIcon } from "lucide-react"

import {
  ALERT_SOFT_TONE_CLASS_NAME,
  Alert,
  AlertDescription,
} from "@/src/shared/components/ui/alert"
import { cn } from "@/src/shared/lib/utils"

type AgentActionIrreversibleNoticeProps = {
  warning: string
}

/** Aviso de una propuesta irreversible que el back todavía no envía en la vista previa. */
export function AgentActionIrreversibleNotice({
  warning,
}: AgentActionIrreversibleNoticeProps) {
  return (
    <Alert className={cn(ALERT_SOFT_TONE_CLASS_NAME.warning, "px-3 py-2")}>
      <TriangleAlertIcon aria-hidden />
      <AlertDescription className="text-[12px] leading-relaxed">
        {warning}
      </AlertDescription>
    </Alert>
  )
}
