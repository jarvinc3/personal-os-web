"use client"

import { getSupabaseBrowserClient } from "@/src/config/supabase/client"
import { startAuthBootstrap } from "@/src/modules/auth/lib/start-auth-bootstrap"
import { useAppStore } from "@/src/shared/store/app-store"
import { useEffect, useRef } from "react"

export function useAuthBootstrap(): void {
  const setBootstrapped = useAppStore((state) => state.setBootstrapped)
  const clearAuthState = useAppStore((state) => state.clearAuthState)
  const bootstrapInFlightRef = useRef<Promise<void> | null>(null)
  const bootstrappedRef = useRef(false)
  const initialSessionScheduledRef = useRef(false)

  useEffect(
    () =>
      startAuthBootstrap({
        supabase: getSupabaseBrowserClient(),
        refs: {
          inFlight: bootstrapInFlightRef,
          bootstrapped: bootstrappedRef,
          initialScheduled: initialSessionScheduledRef,
        },
        onBootstrapped: () => setBootstrapped(true),
        onSessionError: clearAuthState,
      }),
    [clearAuthState, setBootstrapped]
  )
}
