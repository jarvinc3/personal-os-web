"use client"

import {
  InstitutionWalletCard,
  type InstitutionCardModel,
} from "@/src/modules/finance/products"
import { Button } from "@/src/shared/components/ui/button"
import { IconBadge } from "@/src/shared/components/data-display/icon-badge"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { cn, PRESSABLE_CLASS } from "@/src/shared/lib/utils"
import type { FinanceInstitutionType } from "@/src/modules/finance/shared/constants/catalog"
import {
  CheckIcon,
  CreditCardIcon,
  HandCoinsIcon,
  TrendingUpIcon,
  WalletIcon,
  XIcon,
  type LucideIcon,
} from "lucide-react"

export type InstitutionProductChoice =
  "account" | "investment" | "card" | "loan"

type ProductOption = {
  id: InstitutionProductChoice
  title: string
  description: string
  icon: LucideIcon
}

const ACCOUNT_OPTION: ProductOption = {
  id: "account",
  title: "Cuenta",
  description: "Ahorros, corriente",
  icon: WalletIcon,
}
const INVESTMENT_OPTION: ProductOption = {
  id: "investment",
  title: "Inversión",
  description: "Fondos y valores",
  icon: TrendingUpIcon,
}
const CARD_OPTION: ProductOption = {
  id: "card",
  title: "Tarjeta",
  description: "Crédito o débito",
  icon: CreditCardIcon,
}
const LOAN_OPTION: ProductOption = {
  id: "loan",
  title: "Préstamo",
  description: "Cuotas y saldo",
  icon: HandCoinsIcon,
}

function productOptions(
  institutionType?: FinanceInstitutionType
): ProductOption[] {
  if (institutionType === "broker") {
    return [ACCOUNT_OPTION, INVESTMENT_OPTION, CARD_OPTION, LOAN_OPTION]
  }
  return [ACCOUNT_OPTION, CARD_OPTION, LOAN_OPTION]
}

type InstitutionProductStepProps = {
  institutionId: string
  name: string
  card: InstitutionCardModel
  institutionType?: FinanceInstitutionType
  onAddProduct?: (
    choice: InstitutionProductChoice,
    institutionId: string
  ) => void
  onSkip: () => void
}

export function InstitutionProductStep({
  institutionId,
  name,
  card,
  institutionType,
  onAddProduct,
  onSkip,
}: InstitutionProductStepProps) {
  return (
    <div className="flex flex-col gap-4 pb-4">
      <InstitutionWalletCard card={card} />
      <div className="flex flex-col items-center gap-2 py-2 text-center">
        <IconBadge tone="success" size={48}>
          <CheckIcon className="size-6" />
        </IconBadge>
        <p className="text-base font-medium">{name} lista</p>
        <p className="text-sm text-muted-foreground">
          ¿Agregamos tu primer producto?
        </p>
      </div>
      <SummarySection title="Agregar" icon={WalletIcon}>
        {productOptions(institutionType).map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => onAddProduct?.(option.id, institutionId)}
            className={cn(
              "flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left",
              PRESSABLE_CLASS
            )}
          >
            <option.icon className="size-4.5 shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium">{option.title}</span>
              <span className="block text-xs text-muted-foreground">
                {option.description}
              </span>
            </span>
          </button>
        ))}
      </SummarySection>
      <Button
        type="button"
        variant="outline"
        className="h-11 w-full"
        onClick={onSkip}
      >
        <XIcon className="size-4 shrink-0" />
        Ahora no
      </Button>
    </div>
  )
}
