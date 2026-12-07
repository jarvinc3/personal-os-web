"use client"

import type { UseFormSetValue } from "react-hook-form"

import { appToast } from "@/src/shared/lib/feedback/app-toast"
import type { MerchantFormValues } from "@/src/modules/finance/merchants/lib/merchant-form"

export function useMerchantAliases({
  aliases,
  aliasDraft,
  setAliasDraft,
  setValue,
}: {
  aliases: string[]
  aliasDraft: string
  setAliasDraft: (value: string) => void
  setValue: UseFormSetValue<MerchantFormValues>
}) {
  function addAlias() {
    const next = aliasDraft.trim()
    if (!next) {
      return
    }
    const repeated = aliases.some(
      (alias) => alias.trim().toLowerCase() === next.toLowerCase()
    )
    if (repeated) {
      appToast.error({ text1: "Ese nombre ya está en la lista" })
      return
    }
    setValue("aliases", [...aliases, next], { shouldDirty: true })
    setAliasDraft("")
  }

  function removeAlias(alias: string) {
    setValue(
      "aliases",
      aliases.filter((entry) => entry !== alias),
      { shouldDirty: true }
    )
  }

  return { addAlias, removeAlias }
}
