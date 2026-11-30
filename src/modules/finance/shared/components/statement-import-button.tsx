"use client"

import { ApiError } from "@/src/config/api-client"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/finance-error"
import { useUploadStatementImport } from "@/src/modules/finance/shared/hooks/use-statement-import"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { SheetHelpAction } from "@/src/modules/help"
import { Field, FieldLabel } from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@/src/shared/components/ui/attachment"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { appToast } from "@/src/shared/lib/app-toast"
import {
  ArrowRightIcon,
  FileTextIcon,
  FileUpIcon,
  KeyRound,
  XIcon,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { useRef, useState } from "react"
import { useEventSheet } from "@/src/shared/hooks/use-event-sheet"

const PASSWORD_REQUIRED_CODE = "STATEMENT_PASSWORD_REQUIRED"

type StatementImportButtonProps = {
  cardId?: string
  accountId?: string
  label?: string
  variant?: React.ComponentProps<typeof Button>["variant"]
  className?: string
}

export function StatementImportButton({
  cardId,
  accountId,
  label = "Importar estado de cuenta",
  variant = "outline",
  className,
}: StatementImportButtonProps) {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const upload = useUploadStatementImport()
  const [lockedFile, setLockedFile] = useState<File | null>(null)
  const [password, setPassword] = useState("")
  // El archivo elegido no sobrevive a una recarga: la hoja se cierra sola.
  const passwordSheet = useEventSheet(FINANCE_SHEET_KEYS.statementPassword)

  async function send(file: File, pdfPassword?: string) {
    try {
      const { importId } = await upload.mutateAsync({
        cardId,
        accountId,
        file,
        password: pdfPassword,
      })
      passwordSheet.closeSheet()
      setPassword("")
      setLockedFile(null)
      router.push(APP_ROUTES.app.financeStatementImport(importId))
    } catch (error) {
      if (error instanceof ApiError && error.code === PASSWORD_REQUIRED_CODE) {
        setLockedFile(file)
        passwordSheet.openSheet()
        if (pdfPassword) {
          appToast.error({ text1: "La clave no es correcta." })
        }
        return
      }
      appToast.error({ text1: financeErrorMessage(error) })
    }
  }

  function handlePasswordOpenChange(next: boolean) {
    passwordSheet.onOpenChange(next)
    if (!next) {
      setPassword("")
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0]
          event.target.value = ""
          if (!file) {
            return
          }
          void send(file)
        }}
      />
      <Button
        type="button"
        variant={variant}
        className={className}
        disabled={upload.isPending}
        onClick={() => inputRef.current?.click()}
      >
        <FileUpIcon className="size-4 shrink-0" />
        {upload.isPending ? "Leyendo el PDF..." : label}
      </Button>
      {upload.isPending && upload.variables?.file ? (
        <ReadingStatementAttachment file={upload.variables.file} />
      ) : null}
      <Drawer open={passwordSheet.open} onOpenChange={handlePasswordOpenChange}>
        <DrawerContent>
          <SheetHeader
            title="PDF con clave"
            description="Escríbela para leer el estado de cuenta. No la guardamos."
            actions={
              <SheetHelpAction
                sheetKey={FINANCE_SHEET_KEYS.statementPassword}
              />
            }
          />
          <SheetBody>
            <Field className="gap-0.5">
              <FieldLabel
                htmlFor="statement-pdf-password"
                className="pl-2 text-sm text-muted-foreground"
              >
                Clave del PDF
              </FieldLabel>
              <InputGroup className="h-10 overflow-hidden px-1">
                <InputGroupAddon align="inline-start">
                  <KeyRound className="text-muted-foreground" />
                </InputGroupAddon>
                <InputGroupInput
                  id="statement-pdf-password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="off"
                />
              </InputGroup>
            </Field>
          </SheetBody>
          <DrawerFooter className={SHEET_FOOTER_CLASS}>
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => handlePasswordOpenChange(false)}
            >
              <XIcon className="size-4 shrink-0" aria-hidden="true" />
              Cancelar
            </Button>
            <Button
              type="button"
              disabled={upload.isPending || password.trim().length === 0}
              onClick={() => {
                if (lockedFile) {
                  void send(lockedFile, password)
                }
              }}
            >
              <ArrowRightIcon className="size-4 shrink-0" />
              Continuar
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  )
}

function ReadingStatementAttachment({ file }: { file: File }) {
  return (
    <Attachment className="w-full" size="sm" state="uploading">
      <AttachmentMedia>
        <FileTextIcon aria-hidden="true" />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>{file.name}</AttachmentTitle>
        <AttachmentDescription>Leyendo el PDF</AttachmentDescription>
      </AttachmentContent>
    </Attachment>
  )
}
