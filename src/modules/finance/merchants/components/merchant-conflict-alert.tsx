"use client"

import { HandCoinsIcon, StoreIcon } from "lucide-react"
import Link from "next/link"

import type { FinanceMerchantKind } from "@/src/modules/finance/shared/types/entities.types"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/src/shared/components/ui/alert"
import { buttonVariants } from "@/src/shared/components/ui/button"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { cn } from "@/src/shared/lib/utils"

export function MerchantConflictAlert({
  merchantId,
  kind = "MERCHANT",
}: {
  merchantId: string
  kind?: FinanceMerchantKind
}) {
  const isOrigin = kind === "ORIGIN"
  const entityLabel = isOrigin ? "origen" : "comercio"
  const EntityIcon = isOrigin ? HandCoinsIcon : StoreIcon

  return (
    <Alert variant="destructive">
      <EntityIcon />
      <AlertTitle>Ese nombre ya existe</AlertTitle>
      <AlertDescription>
        {isOrigin
          ? "Otro origen usa ese nombre o uno de sus otros nombres."
          : "Otro comercio usa ese nombre o uno de sus nombres alternativos."}
      </AlertDescription>
      <div className="col-start-2 mt-2">
        <Link
          href={APP_ROUTES.app.financeMerchant(merchantId)}
          className={cn(buttonVariants({ size: "sm", variant: "outline" }))}
        >
          <EntityIcon className="size-4 shrink-0" />
          {`Abrir el ${entityLabel} existente`}
        </Link>
      </div>
    </Alert>
  )
}
