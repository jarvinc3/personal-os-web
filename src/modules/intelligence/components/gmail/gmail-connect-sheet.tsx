"use client"

import type { EmailConnectBody } from "@/src/modules/intelligence/lib/gmail/email-connect"
import { INTELLIGENCE_SHEET_KEYS } from "@/src/modules/intelligence/constants/sheet-keys"
import { SheetHelpAction } from "@/src/modules/help"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { MailIcon, XIcon } from "lucide-react"

import { GmailConnectDiscardDialog } from "./gmail-connect-discard-dialog"
import { GmailConnectGoogleDialog } from "./gmail-connect-google-dialog"
import { GmailConnectPeriodField } from "./gmail-connect-period-field"
import { GmailConnectSenderField } from "./gmail-connect-sender-field"
import { useGmailConnectForm } from "./use-gmail-connect-form"

type GmailConnectSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  reconnect: boolean
  importStartAt: string | null
  senderFilter: string | null
  pending: boolean
  onConnect: (body: EmailConnectBody) => void
}

/** El formulario se reinicia al abrir: la hoja arranca desde la conexión actual. */
export function GmailConnectSheet(props: GmailConnectSheetProps) {
  return (
    <GmailConnectSheetForm
      key={`${props.open}-${props.importStartAt ?? ""}-${props.senderFilter ?? ""}`}
      {...props}
    />
  )
}

function GmailConnectSheetForm({
  open,
  onOpenChange,
  reconnect,
  importStartAt,
  senderFilter,
  pending,
  onConnect,
}: GmailConnectSheetProps) {
  const form = useGmailConnectForm({
    reconnect,
    importStartAt,
    senderFilter,
    pending,
    onConnect,
    onOpenChange,
  })

  return (
    <>
      <Drawer
        open={open}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            form.requestClose()
          }
        }}
      >
        <DrawerContent>
          <SheetHeader
            title={reconnect ? "Reconectar Gmail" : "Conectar Gmail"}
            description={
              reconnect
                ? "Elige si mantienes el período actual o mueves el inicio de la importación."
                : "Elige desde cuándo importar tus correos."
            }
            actions={
              <SheetHelpAction
                sheetKey={INTELLIGENCE_SHEET_KEYS.emailConnect}
              />
            }
          />
          <SheetBody>
            <GmailConnectPeriodField
              reconnect={reconnect}
              choice={form.choice}
              currentStart={form.currentStart}
              options={form.periodOptions}
              pending={pending}
              onChange={form.setChoice}
            />
            <GmailConnectSenderField
              sender={form.sender}
              senderError={form.senderError}
              pending={pending}
              onChange={form.setSender}
              onBlur={() => form.setSenderTouched(true)}
            />
          </SheetBody>
          <DrawerFooter className={SHEET_FOOTER_CLASS}>
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              disabled={pending}
              onClick={form.requestClose}
            >
              <XIcon className="size-4 shrink-0" aria-hidden="true" />
              Cancelar
            </Button>
            <Button
              type="button"
              className="flex-1"
              disabled={pending || !form.canSubmit}
              onClick={form.submit}
            >
              {pending ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <MailIcon className="size-4 shrink-0" aria-hidden="true" />
              )}
              {pending
                ? reconnect
                  ? "Reconectando..."
                  : "Conectando..."
                : reconnect
                  ? "Reconectar"
                  : "Conectar"}
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
      <GmailConnectDiscardDialog
        open={form.discardOpen}
        onOpenChange={form.setDiscardOpen}
        onDiscard={form.discardChanges}
      />
      <GmailConnectGoogleDialog
        open={form.googleNoticeOpen}
        onOpenChange={form.setGoogleNoticeOpen}
        onContinue={form.continueToGoogle}
      />
    </>
  )
}
