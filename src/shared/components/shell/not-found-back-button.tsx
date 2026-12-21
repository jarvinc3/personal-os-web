"use client"

import { buttonVariants } from "@/src/shared/components/ui/button"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { useBackTo } from "@/src/shared/hooks/use-back-to"
import { cn } from "@/src/shared/lib/utils"
import { ArrowLeftIcon } from "lucide-react"

export function NotFoundBackButton() {
  const handleBack = useBackTo(APP_ROUTES.app.home)

  return (
    <button
      type="button"
      onClick={handleBack}
      className={cn(
        buttonVariants({
          size: "lg",
          className:
            "relative shadow-[4px_4px_0px_0px_#111827] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none",
        })
      )}
    >
      <ArrowLeftIcon className="size-4 shrink-0" aria-hidden="true" />
      Volver atrás
    </button>
  )
}
