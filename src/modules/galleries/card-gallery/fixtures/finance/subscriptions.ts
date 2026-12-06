import type { FinanceSubscription } from "@/src/modules/finance/shared/types/entities.types"
import { galleryInstitution } from "@/src/modules/galleries/card-gallery/fixtures/finance/institutions"
import { galleryCreditCard } from "@/src/modules/galleries/card-gallery/fixtures/finance/cards"

import {
  CREATED_AT,
  UPDATED_AT,
} from "@/src/modules/galleries/card-gallery/fixtures/finance/timestamps"

const sharedSubscription = {
  normalizedKey: "suscripcion ejemplo",
  domain: "suscripcion-ejemplo.test",
  logoUrl: null,
  amount: "1499.00",
  currency: "DOP",
  billingCycle: "MONTHLY",
  billingInterval: 1,
  anchorDate: "2026-01-24",
  nextBillingDate: "2026-10-25",
  trialEndsAt: null,
  status: "ACTIVE",
  pausedAt: null,
  cancelledAt: null,
  reminderDaysBefore: 3,
  lastRemindedFor: null,
  lastChargeMismatch: false,
  lastPaymentAmount: null,
  cardId: galleryCreditCard.id,
  cardName: galleryCreditCard.name,
  accountId: null,
  accountName: null,
  categoryId: "cat-suscripciones",
  category: {
    id: "cat-suscripciones",
    name: "Suscripciones",
    icon: "\u{1F501}",
    color: "#7C3AED",
  },
  paymentMethod: {
    type: "CARD",
    id: galleryCreditCard.id,
    name: galleryCreditCard.name,
    institution: galleryInstitution.name,
    last4: galleryCreditCard.lastFour,
    logoUrl: null,
  },
  manageUrl: "https://suscripcion-ejemplo.test",
  notes: null,
  sourcePatternId: null,
  monthlyEquivalent: "1499.00",
  annualEquivalent: "17988.00",
  daysUntil: 2,
  createdAt: CREATED_AT,
  updatedAt: UPDATED_AT,
} satisfies Omit<FinanceSubscription, "id" | "name">

export const gallerySubscription: FinanceSubscription = {
  ...sharedSubscription,
  id: "sub-ejemplo",
  name: "Suscripción Ejemplo",
  nextBillingDate: "2026-11-05",
  daysUntil: 13,
}

export const galleryWarningSubscription: FinanceSubscription = {
  ...sharedSubscription,
  id: "sub-aviso",
  name: "Suscripción con aviso",
  nextBillingDate: "2026-10-24",
  daysUntil: 1,
  lastChargeMismatch: true,
  lastPaymentAmount: "1799.00",
}

export const galleryPausedSubscription: FinanceSubscription = {
  ...sharedSubscription,
  id: "sub-pausada",
  name: "Suscripción pausada",
  status: "PAUSED",
  pausedAt: "2026-10-05T12:00:00.000Z",
  daysUntil: 2,
}

export const galleryOverdueSubscription: FinanceSubscription = {
  ...sharedSubscription,
  id: "sub-vencida",
  name: "Suscripción vencida",
  nextBillingDate: "2026-10-18",
  daysUntil: -5,
}

export const galleryTrialSubscription: FinanceSubscription = {
  ...sharedSubscription,
  id: "sub-gratis",
  name: "Suscripción en prueba",
  nextBillingDate: "2026-11-10",
  trialEndsAt: "2026-11-05",
  daysUntil: 18,
}
