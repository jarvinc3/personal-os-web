"use client"

import { KeepAwakeActionBar } from "@/src/modules/keep-awake/components/keep-awake-action-bar"
import { KeepAwakeAlertSheet } from "@/src/modules/keep-awake/components/keep-awake-alert-sheet"
import { KeepAwakeDurationControls } from "@/src/modules/keep-awake/components/keep-awake-duration-controls"
import { KeepAwakeGridPattern } from "@/src/modules/keep-awake/components/keep-awake-grid-pattern"
import { KeepAwakeHelpSheet } from "@/src/modules/keep-awake/components/keep-awake-help-sheet"
import { KeepAwakeHistorySheet } from "@/src/modules/keep-awake/components/keep-awake-history-sheet"
import { KeepAwakePanelToolbar } from "@/src/modules/keep-awake/components/keep-awake-panel-toolbar"
import { KeepAwakeReminderPrompt } from "@/src/modules/keep-awake/components/keep-awake-reminder-prompt-sheet"
import { KeepAwakeReminderSheet } from "@/src/modules/keep-awake/components/keep-awake-reminder-sheet"
import { KeepAwakeStatusGroup } from "@/src/modules/keep-awake/components/keep-awake-status-group"
import { KeepAwakeTimerGroup } from "@/src/modules/keep-awake/components/keep-awake-timer-group"
import { KeepAwakeLayout } from "@/src/modules/keep-awake/components/layout/keep-awake-layout"
import { KeepAwakeGate } from "@/src/modules/keep-awake/layout/keep-awake-gate"
import { KeepAwakeUnsupported } from "@/src/modules/keep-awake/components/keep-awake-unsupported"
import { useKeepAwake } from "@/src/modules/keep-awake/context/keep-awake-context"
import {
  useKeepAwakeSheets,
  type KeepAwakeSheetParam,
} from "@/src/modules/keep-awake/hooks/use-keep-awake-sheets"
import {
  DEFAULT_PREFS,
  getPrefsSnapshot,
  subscribePrefs,
  writePrefs,
} from "@/src/modules/keep-awake/lib/prefs"
import {
  DEFAULT_REMINDER,
  formatReminderTimeLabel,
  getReminderSnapshot,
  subscribeReminder,
} from "@/src/modules/keep-awake/lib/reminders"
import { getKeepAwakeCopy } from "@/src/modules/keep-awake/lib/session-copy"
import type { KeepAwakePhase } from "@/src/modules/keep-awake/types/wake-lock.types"
import { usePageHeader } from "@/src/shared/hooks/use-page-header"
import { useSyncExternalStore } from "react"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"

export function KeepAwakeScreen() {
  return (
    <KeepAwakeGate>
      <KeepAwakeScreenBody />
    </KeepAwakeGate>
  )
}

function isLivePhase(phase: KeepAwakePhase): boolean {
  return phase === "active" || phase === "interrupted" || phase === "pausing"
}

function isSessionPhase(phase: KeepAwakePhase): boolean {
  return isLivePhase(phase) || phase === "paused" || phase === "ending"
}

type UnsupportedScreenProps = {
  history: KeepAwakeSheetParam
}

function UnsupportedScreen({ history }: UnsupportedScreenProps) {
  return (
    <KeepAwakeLayout>
      <KeepAwakeUnsupported
        historyOpen={history.open}
        onHistoryOpenChange={history.setOpen}
      />
    </KeepAwakeLayout>
  )
}

function KeepAwakeScreenBody() {
  const locale = useFormatLocale()
  const keepAwake = useKeepAwake()
  const sheets = useKeepAwakeSheets()
  usePageHeader({ title: "Keep Awake" })

  const prefs = useSyncExternalStore(
    subscribePrefs,
    getPrefsSnapshot,
    () => DEFAULT_PREFS
  )
  const reminder = useSyncExternalStore(
    subscribeReminder,
    getReminderSnapshot,
    () => DEFAULT_REMINDER
  )

  if (!keepAwake.supportsWakeLock) {
    return <UnsupportedScreen history={sheets.history} />
  }

  const reminderLabel = formatReminderTimeLabel(reminder, locale)
  const copy = getKeepAwakeCopy(keepAwake.phase, {
    supportsPip: keepAwake.supportsPip,
    countdown:
      keepAwake.timerDisplay.mode === "countdown" ||
      prefs.timerMode === "countdown",
  })
  const isLive = isLivePhase(keepAwake.phase)
  const inSession = isSessionPhase(keepAwake.phase)

  return (
    <KeepAwakeLayout>
      <KeepAwakeReminderPrompt onConfirm={() => void keepAwake.activate()} />
      <div className="relative overflow-hidden">
        <KeepAwakeGridPattern />
        <div className="relative flex flex-col gap-4 px-4 pt-3 pb-6">
          <KeepAwakePanelToolbar
            reminderOpen={sheets.reminder.open}
            reminderActive={reminder.enabled}
            reminderTime={reminderLabel}
            historyOpen={sheets.history.open}
            helpOpen={sheets.help.open}
            alertOpen={sheets.alert.open}
            showPipAlert={!keepAwake.supportsPip}
            onReminderOpen={() => sheets.reminder.setOpen(true)}
            onHistoryOpen={() => sheets.history.setOpen(true)}
            onHelpOpen={() => sheets.help.setOpen(true)}
            onAlertOpen={() => sheets.alert.setOpen(true)}
          />

          <div className="mx-auto flex w-full max-w-lg flex-col gap-4">
            <KeepAwakeStatusGroup
              phase={keepAwake.phase}
              label={copy.label}
              startTimestamp={keepAwake.startTimestamp}
              inSession={inSession}
              locale={locale}
              reminderActive={reminder.enabled}
              reminderLabel={reminderLabel}
              onOpenReminder={() => sheets.reminder.setOpen(true)}
            />

            <KeepAwakeTimerGroup
              timerDisplay={keepAwake.timerDisplay}
              elapsedSeconds={keepAwake.elapsedSeconds}
              onCopyElapsed={() => void keepAwake.copyElapsed()}
            />

            <KeepAwakeDurationControls
              timerMode={prefs.timerMode}
              durationMinutes={prefs.durationMinutes}
              canEditMode={!inSession && keepAwake.phase !== "activating"}
              onChange={(next) => writePrefs({ ...prefs, ...next })}
            />

            <KeepAwakeActionBar
              toggleLabel={copy.toggleLabel}
              togglePressed={copy.togglePressed}
              busy={copy.busy}
              canToggle={copy.canToggle}
              canEnd={copy.canEnd}
              isLive={isLive}
              pipOpen={keepAwake.pipOpen}
              supportsPip={keepAwake.supportsPip}
              onToggle={() => void keepAwake.toggle()}
              onEnd={() => void keepAwake.end()}
              onOpenOrFocusPip={() => void keepAwake.openOrFocusPip()}
              onClosePip={keepAwake.closePip}
            />
          </div>
        </div>

        <KeepAwakeReminderSheet
          open={sheets.reminder.open}
          onOpenChange={sheets.reminder.setOpen}
        />
        <KeepAwakeHistorySheet
          open={sheets.history.open}
          onOpenChange={sheets.history.setOpen}
        />
        <KeepAwakeHelpSheet
          open={sheets.help.open}
          onOpenChange={sheets.help.setOpen}
        />
        <KeepAwakeAlertSheet
          open={sheets.alert.open}
          onOpenChange={sheets.alert.setOpen}
        />
      </div>
    </KeepAwakeLayout>
  )
}
