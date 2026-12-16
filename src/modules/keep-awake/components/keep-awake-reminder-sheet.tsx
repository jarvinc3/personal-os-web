"use client"

import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SheetHeaderMenu } from "@/src/shared/components/sheets/sheet-header-menu"
import { SheetHelpAction } from "@/src/modules/help"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/src/shared/components/ui/alert-dialog"
import { useSyncExternalStore } from "react"
import {
  DEFAULT_REMINDER,
  subscribeReminder,
  WEEKDAY_LABELS,
  formatReminderTime,
  formatReminderTimeLabel,
  getReminderSnapshot,
  reminderTimeFromDate,
  toggleReminderDay,
  writeReminder,
  type KeepAwakeReminder,
} from "@/src/modules/keep-awake/lib/reminders"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import { WheelField } from "@/src/shared/components/forms/wheel-field"
import { TimePairWheels } from "@/src/shared/components/forms/wheel-picker"
import { PRESSABLE_CLASS, cn } from "@/src/shared/lib/utils"
import { type FormEvent, useState } from "react"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { ClockIcon, SaveIcon, Trash2Icon, XIcon } from "lucide-react"
import { useFormatLocale } from "@/src/modules/settings/hooks/use-format-locale"

type KeepAwakeReminderSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const WEEKDAY_NAMES = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
] as const

const REMINDER_FORM_ID = "keep-awake-reminder-form"

function isPristineClock(reminder: KeepAwakeReminder) {
  return (
    reminder.hour === DEFAULT_REMINDER.hour &&
    reminder.minute === DEFAULT_REMINDER.minute &&
    reminder.lastFiredKey === null
  )
}

function createDraft(stored: KeepAwakeReminder): KeepAwakeReminder {
  if (!stored.enabled && isPristineClock(stored)) {
    const soon = new Date()
    soon.setMinutes(soon.getMinutes() + 1)
    return { ...stored, ...reminderTimeFromDate(soon) }
  }
  return { ...stored }
}

function sameSchedule(left: KeepAwakeReminder, right: KeepAwakeReminder) {
  return (
    left.hour === right.hour &&
    left.minute === right.minute &&
    left.days.length === right.days.length &&
    left.days.every((day, index) => day === right.days[index])
  )
}

export function KeepAwakeReminderSheet({
  open,
  onOpenChange,
}: KeepAwakeReminderSheetProps) {
  const reminder = useSyncExternalStore(
    subscribeReminder,
    getReminderSnapshot,
    () => DEFAULT_REMINDER
  )
  const [confirmRemove, setConfirmRemove] = useState(false)

  function disable() {
    writeReminder({ ...getReminderSnapshot(), enabled: false })
    setConfirmRemove(false)
    onOpenChange(false)
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <SheetHeader
          title="Recordatorio"
          actions={
            <>
              <SheetHelpAction sheetKey="keep-awake-reminder-sheet" />
              {reminder.enabled ? (
                <SheetHeaderMenu
                  label="Opciones del recordatorio"
                  actions={[
                    {
                      id: "remove",
                      label: "Quitar",
                      icon: Trash2Icon,
                      destructive: true,
                      onSelect: () => setConfirmRemove(true),
                    },
                  ]}
                />
              ) : null}
            </>
          }
        />
        <SheetBody>
          {open ? (
            <KeepAwakeReminderForm onSaved={() => onOpenChange(false)} />
          ) : null}
        </SheetBody>
        <DrawerFooter className={SHEET_FOOTER_CLASS}>
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={() => onOpenChange(false)}
          >
            <XIcon className="size-4 shrink-0" aria-hidden="true" />
            Cancelar
          </Button>
          <Button
            type="submit"
            form={REMINDER_FORM_ID}
            className={cn(PRESSABLE_CLASS, "flex-1")}
          >
            <SaveIcon className="size-4 shrink-0" />
            Guardar
          </Button>
        </DrawerFooter>
      </DrawerContent>
      <AlertDialog
        open={confirmRemove}
        onOpenChange={(nextOpen) => setConfirmRemove(nextOpen)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Quitar el recordatorio?</AlertDialogTitle>
            <AlertDialogDescription>
              Dejará de avisarte a la hora configurada. Puedes activarlo de
              nuevo cuando quieras.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              <XIcon className="size-4 shrink-0" aria-hidden="true" />
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={disable}>
              <Trash2Icon className="size-4 shrink-0" aria-hidden="true" />
              Quitar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Drawer>
  )
}

export function KeepAwakeReminderForm({ onSaved }: { onSaved: () => void }) {
  const locale = useFormatLocale()
  const stored = getReminderSnapshot()
  const [draft, setDraft] = useState(() => createDraft(stored))
  const today = new Date().getDay()
  const everyDay = draft.days.length === 0 || draft.days.length === 7

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (
      typeof Notification !== "undefined" &&
      Notification.permission === "default"
    ) {
      try {
        await Notification.requestPermission()
      } catch {
        /* ignore */
      }
    }
    writeReminder({
      ...draft,
      enabled: true,
      lastFiredKey: sameSchedule(draft, stored) ? stored.lastFiredKey : null,
    })
    onSaved()
  }

  return (
    <form
      id={REMINDER_FORM_ID}
      className="flex flex-col gap-4"
      onSubmit={(event) => void handleSubmit(event)}
    >
      <SummarySection title="Hora exacta" icon={ClockIcon}>
        <WheelField
          valueLabel={formatReminderTimeLabel(draft, locale)}
          icon={ClockIcon}
        >
          <TimePairWheels
            value={formatReminderTime(draft)}
            minuteStep={1}
            onChange={(next) => {
              const [hourText, minuteText] = next.split(":")
              setDraft({
                ...draft,
                hour: Number(hourText) || 0,
                minute: Number(minuteText) || 0,
              })
            }}
          />
        </WheelField>
      </SummarySection>

      <div
        className="grid grid-cols-7 items-center gap-1.5"
        role="group"
        aria-label="Días"
      >
        {WEEKDAY_LABELS.map((label, day) => {
          const pressed = draft.days.includes(day)
          const selected = everyDay || pressed
          const isToday = day === today
          return (
            <div key={label} className="flex items-center justify-center">
              <Button
                type="button"
                size="icon"
                variant={selected ? "default" : "outline"}
                aria-pressed={everyDay ? true : pressed}
                aria-current={isToday ? "date" : undefined}
                aria-label={
                  isToday ? `${WEEKDAY_NAMES[day]}, hoy` : WEEKDAY_NAMES[day]
                }
                className={cn(
                  PRESSABLE_CLASS,
                  "size-10 rounded-full",
                  isToday &&
                    "ring-2 ring-ring ring-offset-2 ring-offset-background"
                )}
                onClick={() =>
                  setDraft({
                    ...draft,
                    days: toggleReminderDay(draft.days, day),
                  })
                }
              >
                {label}
              </Button>
            </div>
          )
        })}
      </div>

      <Button
        type="button"
        size="sm"
        variant={everyDay ? "secondary" : "ghost"}
        className={cn(PRESSABLE_CLASS, "self-end")}
        aria-pressed={everyDay}
        onClick={() => setDraft({ ...draft, days: [] })}
      >
        Todos los días
      </Button>
    </form>
  )
}

export { REMINDER_FORM_ID }
