import { buildInstitutionCardFromCatalog } from "@/src/modules/finance/products"
import type { InstitutionCardModel } from "@/src/modules/finance/products"
import { brandPreviewUrl } from "@/src/modules/finance/shared/components/brand-logo"
import {
  formatFinanceMoney,
  type FinanceMoneyDisplay,
} from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceInstitution } from "@/src/modules/finance/shared/types/entities.types"
import type { InstitutionFormValues } from "@/src/modules/finance/institutions/lib/institution-form"

const PREVIEW_INSTITUTION_ID = "preview"
const UNSAVED_INSTITUTION_NAME = "Nueva institución"
const NO_BALANCE = "0"

/** Logo del sitio o, si el dominio no cambió, el que ya tenía la institución. */
export function institutionPreviewLogo(
  institution: FinanceInstitution | null,
  domain: string
): string | null {
  const catalogLogo = brandPreviewUrl(domain)
  if (catalogLogo) {
    return catalogLogo
  }
  return institution?.domain === domain ? institution.logoUrl : null
}

type InstitutionPreviewInput = {
  institution: FinanceInstitution | null
  values: Partial<InstitutionFormValues>
  display: FinanceMoneyDisplay
}

export function buildInstitutionPreviewCard({
  institution,
  values,
  display,
}: InstitutionPreviewInput): InstitutionCardModel {
  return buildInstitutionCardFromCatalog({
    institution: {
      id: institution?.id ?? PREVIEW_INSTITUTION_ID,
      name: values.name?.trim() || UNSAVED_INSTITUTION_NAME,
      type: values.type,
      shortName: null,
      domain: values.domain || null,
      color: values.color || null,
      logoUrl: institutionPreviewLogo(institution, values.domain ?? ""),
      country: values.country || null,
      isActive: true,
      isSystem: false,
    },
    counts: { accounts: 0 },
    balanceAmount: formatFinanceMoney(NO_BALANCE, display),
    balance: { value: NO_BALANCE, display },
  })
}
