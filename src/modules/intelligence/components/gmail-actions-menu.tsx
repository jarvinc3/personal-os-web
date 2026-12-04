"use client"

import type { GmailStatus } from "@/src/modules/intelligence/gmail-status"
import { Button } from "@/src/shared/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/src/shared/components/ui/dropdown-menu"
import { Mail, MoreHorizontal, RefreshCw, Trash2 } from "lucide-react"

type GmailActionsMenuProps = {
  syncBusy: boolean
  connectBusy: boolean
  resetBusy: boolean
  syncInProgress: boolean
  status: GmailStatus
  onSync: () => void
  onReconnect: () => void
  onRequestReset: () => void
}

/** Sync, reconnect and reset of the connected mailbox. */
export function GmailActionsMenu({
  syncBusy,
  connectBusy,
  resetBusy,
  syncInProgress,
  status,
  onSync,
  onReconnect,
  onRequestReset,
}: GmailActionsMenuProps) {
  const syncDisabled =
    syncBusy ||
    syncInProgress ||
    status.state === "syncing" ||
    status.state === "classifying"

  return (
    <div className="flex justify-end">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button type="button" variant="outline" size="sm" />}
        >
          <MoreHorizontal aria-hidden="true" />
          Más acciones
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-56">
          <DropdownMenuGroup>
            <DropdownMenuItem disabled={syncDisabled} onClick={onSync}>
              <RefreshCw />
              Sincronizar ahora
            </DropdownMenuItem>
            <DropdownMenuItem disabled={connectBusy} onClick={onReconnect}>
              <Mail />
              Reconectar Gmail
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              disabled={resetBusy || syncInProgress}
              onClick={onRequestReset}
            >
              <Trash2 />
              Vaciar correo importado
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
