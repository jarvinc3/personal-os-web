import type { FinanceAccount } from "@/src/modules/finance/shared/types/entities.types"
import {
  galleryInstitution,
  galleryCashInstitution,
} from "@/src/modules/galleries/card-gallery/fixtures/finance/institutions"

import {
  CREATED_AT,
  UPDATED_AT,
} from "@/src/modules/galleries/card-gallery/fixtures/finance/timestamps"

export const galleryCheckingAccount: FinanceAccount = {
  id: "acc-principal",
  institutionId: galleryInstitution.id,
  institutionName: galleryInstitution.name,
  institutionLogoUrl: null,
  name: "Cuenta principal",
  type: "CHECKING",
  currency: "DOP",
  accountNumberLast4: "4821",
  isDefaultForInstitution: true,
  balance: "125000.00",
  earmarkedAmount: "15000.00",
  freeBalance: "110000.00",
  color: "#1D4ED8",
  isActive: true,
  createdAt: CREATED_AT,
  updatedAt: UPDATED_AT,
}

export const galleryNeutralAccount: FinanceAccount = {
  ...galleryCheckingAccount,
  id: "acc-ahorros",
  name: "Cuenta de ahorros",
  type: "SAVINGS",
  accountNumberLast4: "9034",
  balance: "48000.00",
  earmarkedAmount: "0.00",
  freeBalance: "48000.00",
  color: null,
  isDefaultForInstitution: false,
}

export const galleryLongNameAccount: FinanceAccount = {
  ...galleryNeutralAccount,
  id: "acc-nombre-largo",
  name: "Cuenta de ahorros para emergencias y viajes largos",
}

export const galleryUsdAccount: FinanceAccount = {
  ...galleryCheckingAccount,
  id: "acc-dolares",
  name: "Cuenta en dólares",
  type: "SAVINGS",
  currency: "USD",
  accountNumberLast4: "7710",
  balance: "2400.00",
  earmarkedAmount: "0.00",
  freeBalance: "2400.00",
  color: "#0F766E",
  isDefaultForInstitution: false,
}

export const galleryCashAccount: FinanceAccount = {
  ...galleryCheckingAccount,
  id: "acc-efectivo",
  institutionId: galleryCashInstitution.id,
  institutionName: galleryCashInstitution.name,
  name: "Efectivo",
  type: "CASH",
  accountNumberLast4: null,
  balance: "8500.00",
  earmarkedAmount: "0.00",
  freeBalance: "8500.00",
  color: null,
  isDefaultForInstitution: false,
}
