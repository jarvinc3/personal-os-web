"use client"

import { ApiError } from "@/src/config/api-client"
import { useUploadStatementImport } from "@/src/modules/finance/shared/hooks/planning/use-statement-import"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { StatementImportPasswordSheet } from "@/src/modules/finance/shared/components/statement-import-password-sheet"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { FileUploader } from "@/src/shared/components/forms/file-uploader"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useEventSheet } from "@/src/shared/hooks/use-event-sheet"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { useRouter } from "next/navigation"
import { useState } from "react"

const PASSWORD_REQUIRED_CODE = "STATEMENT_PASSWORD_REQUIRED"
const PASSWORD_REQUIRED_MESSAGE =
  "El PDF tiene contraseña. Escríbela para importarlo."
const WRONG_PASSWORD_MESSAGE = "La clave no es correcta."
const STATEMENT_MAX_SIZE_MB = 10

type StatementImportFieldProps = {
  cardId?: string
  accountId?: string
  label?: string
  className?: string
}

function isPasswordRequired(error: unknown): boolean {
  return error instanceof ApiError && error.code === PASSWORD_REQUIRED_CODE
}

/**
 * Importa un estado de cuenta en PDF. El archivo se queda a la vista mientras
 * sube; si el PDF pide contraseña, la hoja la pide y la importación sigue con
 * ese mismo archivo. Al terminar, la app abre el resultado.
 */
export function StatementImportField({
  cardId,
  accountId,
  label = "Importar estado de cuenta",
  className,
}: StatementImportFieldProps) {
  const router = useRouter()
  const upload = useUploadStatementImport()
  const [password, setPassword] = useState("")
  const [lockedFile, setLockedFile] = useState<File | null>(null)
  // El archivo elegido no sobrevive a una recarga: la hoja se cierra sola.
  const passwordSheet = useEventSheet(FINANCE_SHEET_KEYS.statementPassword)

  function openResult(importId: string): void {
    router.push(APP_ROUTES.app.financeStatementImport(importId))
  }

  async function sendStatement(file: File, pdfPassword?: string) {
    const { importId } = await upload.mutateAsync({
      cardId,
      accountId,
      file,
      password: pdfPassword,
    })
    return importId
  }

  async function uploadStatement(file: File): Promise<void> {
    try {
      openResult(await sendStatement(file))
    } catch (error) {
      if (isPasswordRequired(error)) {
        setLockedFile(file)
        passwordSheet.openSheet()
        throw new Error(PASSWORD_REQUIRED_MESSAGE, { cause: error })
      }
      throw new Error(financeErrorMessage(error), { cause: error })
    }
  }

  async function continueWithPassword(): Promise<void> {
    if (lockedFile === null) {
      return
    }
    try {
      const importId = await sendStatement(lockedFile, password)
      setPassword("")
      setLockedFile(null)
      passwordSheet.closeSheet()
      openResult(importId)
    } catch (error) {
      if (isPasswordRequired(error)) {
        appToast.error({ text1: WRONG_PASSWORD_MESSAGE })
        return
      }
      appToast.error({ text1: financeErrorMessage(error) })
      passwordSheet.closeSheet()
    }
  }

  function handlePasswordOpenChange(next: boolean): void {
    passwordSheet.onOpenChange(next)
    if (!next) {
      setPassword("")
    }
  }

  return (
    <>
      <FileUploader
        variant="files"
        label={label}
        accept={["application/pdf"]}
        maxFiles={1}
        maxSizeMB={STATEMENT_MAX_SIZE_MB}
        className={className}
        upload={uploadStatement}
      />
      <StatementImportPasswordSheet
        open={passwordSheet.open}
        onOpenChange={handlePasswordOpenChange}
        password={password}
        onPasswordChange={setPassword}
        isPending={upload.isPending}
        canContinue={password.trim().length > 0}
        onContinue={() => void continueWithPassword()}
      />
    </>
  )
}
