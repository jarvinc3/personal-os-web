"use client"

import { useState } from "react"

import {
  EMAIL_IMPORT_PERIODS,
  EMAIL_IMPORT_PERIOD_LABELS,
  KEEP_EMAIL_IMPORT_PERIOD,
  emailConnectBody,
  emailConnectSchema,
  emailConnectHasChanges,
  emailImportStartLabel,
  type EmailConnectBody,
  type EmailImportPeriodChoice,
} from "@/src/modules/intelligence/lib/gmail/email-connect"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import {
  CalendarDays,
  CalendarRange,
  History,
  Sun,
  type LucideIcon,
} from "lucide-react"

type GmailConnectFormOptions = {
  reconnect: boolean
  importStartAt: string | null
  senderFilter: string | null
  pending: boolean
  onConnect: (body: EmailConnectBody) => void
  onOpenChange: (open: boolean) => void
}

export type GmailConnectPeriod = EmailImportPeriodChoice | ""

export type GmailPeriodOption = {
  value: GmailConnectPeriod
  label: string
  icon: LucideIcon
}

const PERIOD_ICONS = {
  TODAY: Sun,
  LAST_MONTH: CalendarDays,
  LAST_3_MONTHS: CalendarRange,
} as const

export function useGmailConnectForm({
  reconnect,
  importStartAt,
  senderFilter,
  pending,
  onConnect,
  onOpenChange,
}: GmailConnectFormOptions) {
  const locale = useFormatLocale()
  const initialChoice: GmailConnectPeriod = reconnect
    ? KEEP_EMAIL_IMPORT_PERIOD
    : ""
  const initialSender = senderFilter ?? ""
  const [choice, setChoice] = useState<GmailConnectPeriod>(initialChoice)
  const [sender, setSender] = useState(initialSender)
  const [senderTouched, setSenderTouched] = useState(false)
  const [discardOpen, setDiscardOpen] = useState(false)
  const [googleNoticeOpen, setGoogleNoticeOpen] = useState(false)
  const [pendingConnectBody, setPendingConnectBody] =
    useState<EmailConnectBody | null>(null)
  const connectSchema = emailConnectSchema({ reconnect })
  const canSubmit = connectSchema.safeParse({
    choice,
    senderFilter: sender,
  }).success
  const senderResult = connectSchema.shape.senderFilter.safeParse(sender)
  const senderError =
    senderTouched && !senderResult.success
      ? senderResult.error.issues[0]?.message
      : undefined
  const hasChanges = emailConnectHasChanges(
    { choice, senderFilter: sender },
    { choice: initialChoice, senderFilter: initialSender }
  )
  const periodOptions: GmailPeriodOption[] = [
    ...(reconnect
      ? [
          {
            value: KEEP_EMAIL_IMPORT_PERIOD,
            label: "Mantener el actual",
            icon: History,
          },
        ]
      : []),
    ...EMAIL_IMPORT_PERIODS.map((period) => ({
      value: period,
      label: EMAIL_IMPORT_PERIOD_LABELS[period],
      icon: PERIOD_ICONS[period],
    })),
  ]

  function submit() {
    const parsed = connectSchema.safeParse({
      choice,
      senderFilter: sender,
    })
    if (!parsed.success) {
      appToast.error({
        text1:
          parsed.error.issues[0]?.message ?? "Revisa el período y el filtro.",
      })
      return
    }
    setPendingConnectBody(
      emailConnectBody({
        choice: parsed.data.choice,
        senderFilter: parsed.data.senderFilter,
      })
    )
    setGoogleNoticeOpen(true)
  }

  function continueToGoogle() {
    if (!pendingConnectBody) {
      return
    }
    setGoogleNoticeOpen(false)
    onConnect(pendingConnectBody)
  }

  function requestClose() {
    if (pending) {
      return
    }
    if (hasChanges) {
      setDiscardOpen(true)
      return
    }
    onOpenChange(false)
  }

  function discardChanges() {
    setDiscardOpen(false)
    onOpenChange(false)
  }

  return {
    currentStart: emailImportStartLabel(importStartAt, locale),
    choice,
    setChoice,
    sender,
    setSender,
    senderError,
    setSenderTouched,
    periodOptions,
    canSubmit,
    discardOpen,
    setDiscardOpen,
    googleNoticeOpen,
    setGoogleNoticeOpen,
    continueToGoogle,
    submit,
    requestClose,
    discardChanges,
  }
}
