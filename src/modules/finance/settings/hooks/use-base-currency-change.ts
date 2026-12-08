"use client"

import { apiPost } from "@/src/config/api-client"
import { API_ENDPOINTS } from "@/src/shared/constants/api-endpoints"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"

/** Cambio de la moneda principal, con su confirmación pendiente. */
export function useBaseCurrencyChange() {
  const queryClient = useQueryClient()
  const [nextCurrency, setNextCurrency] = useState<string | null>(null)

  const mutation = useMutation({
    mutationFn: async (baseCurrency: string) => {
      await apiPost(API_ENDPOINTS.FINANCE.BASE_CURRENCY, { baseCurrency })
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries()
      appToast.success({
        text1: "Moneda principal actualizada",
        text2: "Los importes en moneda base se recalcularon.",
      })
    },
    onError: (error) => {
      appToast.error({
        text1: "No se pudo cambiar la moneda",
        text2: error.message,
      })
    },
  })

  const cancel = () => {
    if (!mutation.isPending) {
      setNextCurrency(null)
    }
  }

  const confirm = () => {
    if (!nextCurrency) {
      return
    }
    mutation.mutate(nextCurrency, {
      onSettled: () => setNextCurrency(null),
    })
  }

  return {
    isOpen: nextCurrency !== null,
    nextCurrency,
    isPending: mutation.isPending,
    request: setNextCurrency,
    cancel,
    confirm,
  }
}
