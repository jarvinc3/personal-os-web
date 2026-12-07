"use client"

import { StoreIcon } from "lucide-react"
import Link from "next/link"

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/src/shared/components/ui/alert"
import { buttonVariants } from "@/src/shared/components/ui/button"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { cn } from "@/src/shared/lib/utils"

export function MerchantConflictAlert({ merchantId }: { merchantId: string }) {
  return (
    <Alert variant="destructive">
      <StoreIcon />
      <AlertTitle>Ese nombre ya existe</AlertTitle>
      <AlertDescription>
        Otro comercio usa ese nombre o uno de sus nombres alternativos.
      </AlertDescription>
      <div className="col-start-2 mt-2">
        <Link
          href={APP_ROUTES.app.financeMerchant(merchantId)}
          className={cn(buttonVariants({ size: "sm", variant: "outline" }))}
        >
          <StoreIcon className="size-4 shrink-0" />
          Abrir el comercio existente
        </Link>
      </div>
    </Alert>
  )
}
