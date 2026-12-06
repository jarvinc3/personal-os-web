"use client"

import { useState } from "react"
import { CheckIcon, XIcon } from "lucide-react"

import { useUserModuleConfig } from "@/src/modules/settings/hooks/use-user-module-config"
import { ReviewSettingsFields } from "@/src/modules/intelligence/components/review/settings/review-settings-fields"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { INTELLIGENCE_SHEET_KEYS } from "@/src/modules/intelligence/constants/sheet-keys"
import { SheetHelpAction } from "@/src/modules/help"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

type ReviewSettingsSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ReviewSettingsSheet(props: ReviewSettingsSheetProps) {
  const { config, updateConfig, updateMutation, profileQuery } =
    useUserModuleConfig("ai")
  const emailConfig = config.email

  return (
    <ReviewSettingsSheetForm
      key={`${props.open ? "open" : "closed"}-${emailConfig.reviewConfidenceThreshold}-${emailConfig.acceptVerifiedSenders}`}
      {...props}
      initialThreshold={emailConfig.reviewConfidenceThreshold}
      initialAcceptVerifiedSenders={emailConfig.acceptVerifiedSenders}
      canSave={profileQuery.isSuccess}
      loadFailed={profileQuery.isError}
      pending={updateMutation.isPending}
      onSave={async (threshold, acceptVerifiedSenders) => {
        await updateConfig({
          email: {
            reviewConfidenceThreshold: threshold,
            acceptVerifiedSenders,
          },
        })
        appToast.success({ text1: "Ajustes de revisión guardados" })
        props.onOpenChange(false)
      }}
    />
  )
}

function ReviewSettingsSheetForm({
  open,
  onOpenChange,
  initialThreshold,
  initialAcceptVerifiedSenders,
  canSave,
  loadFailed,
  pending,
  onSave,
}: ReviewSettingsSheetProps & {
  initialThreshold: number
  initialAcceptVerifiedSenders: boolean
  canSave: boolean
  loadFailed: boolean
  pending: boolean
  onSave: (threshold: number, acceptVerifiedSenders: boolean) => Promise<void>
}) {
  const [thresholdPercent, setThresholdPercent] = useState(
    Math.round(initialThreshold * 100)
  )
  const [acceptVerifiedSenders, setAcceptVerifiedSenders] = useState(
    initialAcceptVerifiedSenders
  )
  const dirty =
    thresholdPercent / 100 !== initialThreshold ||
    acceptVerifiedSenders !== initialAcceptVerifiedSenders

  async function save() {
    try {
      await onSave(thresholdPercent / 100, acceptVerifiedSenders)
    } catch {
      // useUserModuleConfig muestra el error del API.
    }
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader
          title="Ajustes de revisión"
          description="Controla cuándo un correo necesita revisión humana."
          actions={
            <SheetHelpAction
              sheetKey={INTELLIGENCE_SHEET_KEYS.reviewSettings}
            />
          }
        />
        <SheetBody>
          <ReviewSettingsFields
            thresholdPercent={thresholdPercent}
            acceptVerifiedSenders={acceptVerifiedSenders}
            canSave={canSave}
            loadFailed={loadFailed}
            onThresholdChange={setThresholdPercent}
            onAcceptVerifiedSendersChange={setAcceptVerifiedSenders}
          />
        </SheetBody>
        <DrawerFooter className={SHEET_FOOTER_CLASS}>
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={() => onOpenChange(false)}
            disabled={pending}
          >
            <XIcon data-icon="inline-start" /> Cancelar
          </Button>
          <Button
            type="button"
            className="flex-1"
            onClick={() => void save()}
            disabled={!dirty || !canSave || pending}
          >
            <CheckIcon data-icon="inline-start" /> Guardar
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
