"use client"

import { useProfile } from "@/src/modules/settings"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { useCallback } from "react"

type PreferencePatch = Parameters<
  ReturnType<typeof useProfile>["updatePreferences"]
>[0]

export type NotificationPreferenceToggle = (
  patch: PreferencePatch,
  successMessage: string
) => Promise<void>

export function useNotificationPreferenceToggle() {
  const { savePreferences } = useProfile()

  return useCallback(
    (patch: PreferencePatch, successMessage: string): Promise<void> =>
      new Promise((resolve) => {
        savePreferences(patch, {
          onSuccess: () => {
            appToast.success({
              text1: "Guardado",
              text2: successMessage,
            })
            resolve()
          },
          onError: () => {
            // useProfile ya muestra el toast del fallo; aquí solo se cierra la promesa.
            resolve()
          },
        })
      }),
    [savePreferences]
  )
}
