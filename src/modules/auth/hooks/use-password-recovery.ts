"use client"

import { supabaseAuthService } from "@/src/modules/auth/services/supabase-auth.service"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { useAppStore } from "@/src/shared/store/app-store"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"

export const RECOVERY_SESSION_QUERY_KEY = ["auth", "recovery-session"] as const

/** La sesión que dejó el enlace del correo; sin ella no hay contraseña que cambiar. */
export function useRecoverySession() {
  return useQuery({
    queryKey: RECOVERY_SESSION_QUERY_KEY,
    queryFn: () => supabaseAuthService.bootstrap(),
    retry: false,
  })
}

export function useRequestPasswordReset() {
  return useMutation({
    mutationFn: (email: string) =>
      supabaseAuthService.requestPasswordReset(email),
  })
}

/**
 * Guarda la contraseña nueva y deja la sesión cerrada para que la persona entre
 * otra vez con ella. Si el cierre falla, se queda donde está y lo explica: ir a
 * `/login` con la sesión abierta acabaría rebotando a `/home`.
 */
export function useResetPassword() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const clearAuthState = useAppStore((state) => state.clearAuthState)

  return useMutation({
    mutationFn: (password: string) =>
      supabaseAuthService.updatePassword(password),
    onSuccess: async () => {
      try {
        await supabaseAuthService.logout()
      } catch {
        appToast.error({
          text1: "La contraseña se guardó",
          text2: "No pudimos cerrar la sesión; ciérrala desde Ajustes.",
        })
        return
      }

      clearAuthState()
      await queryClient.clear()
      appToast.success({
        text1: "Contraseña actualizada",
        text2: "Inicia sesión con la contraseña nueva.",
      })
      router.push(APP_ROUTES.auth.login)
    },
  })
}
