import { MailOpenIcon } from "lucide-react"

import type { RowAction } from "@/src/shared/components/lists/row-actions"

type MessageActionsInput = {
  messageId: string
  onOpen: (messageId: string) => void
}

/** Las acciones de un correo en la lista de mensajes. */
export function buildMessageActions({
  messageId,
  onOpen,
}: MessageActionsInput): RowAction[] {
  return [
    {
      id: "open",
      label: "Abrir detalle",
      icon: MailOpenIcon,
      quickAction: true,
      onSelect: () => onOpen(messageId),
    },
  ]
}
