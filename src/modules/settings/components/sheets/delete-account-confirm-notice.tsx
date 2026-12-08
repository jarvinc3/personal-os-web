"use client"

import type { ReauthConfirmMode } from "@/src/modules/settings/lib/wipe/wipe-confirm"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/src/shared/components/ui/alert"
import { AlertTriangle } from "lucide-react"

const NOTICES = {
  google: {
    title: "Cuenta vinculada con Google",
    description:
      "Confirma tu identidad con Google para eliminar la cuenta. Serás redirigido a Google y, al volver, podrás confirmar la eliminación definitiva.",
  },
  unavailable: {
    title: "No se puede confirmar",
    description:
      "Esta sesión no tiene contraseña ni un acceso solo con Google, así que la cuenta no se puede eliminar desde aquí.",
  },
} as const

type DeleteAccountConfirmNoticeProps = {
  mode: ReauthConfirmMode
}

export function DeleteAccountConfirmNotice({
  mode,
}: DeleteAccountConfirmNoticeProps) {
  if (mode !== "google" && mode !== "unavailable") {
    return null
  }
  const notice = NOTICES[mode]

  return (
    <Alert variant="destructive" className="mt-2">
      <AlertTriangle />
      <AlertTitle>{notice.title}</AlertTitle>
      <AlertDescription>{notice.description}</AlertDescription>
    </Alert>
  )
}
