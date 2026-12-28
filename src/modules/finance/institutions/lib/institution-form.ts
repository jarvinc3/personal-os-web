import { z } from "zod"

import {
  FINANCE_INSTITUTION_TYPES,
  type FinanceInstitutionType,
} from "@/src/modules/finance/shared/constants/catalog"
import type { FinanceInstitution } from "@/src/modules/finance/shared/types/entities.types"
import {
  catalogEntryDisplayName,
  type InstitutionCatalogBrand,
  type InstitutionCatalogEntry,
  type InstitutionCatalogFilter,
} from "@/src/modules/finance/institutions/lib/institution-catalog"

export const DEFAULT_INSTITUTION_TYPE: FinanceInstitutionType = "bank"
export const DEFAULT_INSTITUTION_COUNTRY = "DO"
export const DEFAULT_INSTITUTION_SORT_ORDER = "0"

export const institutionSchema = z.object({
  name: z.string().trim().min(1, "Nombre obligatorio").max(120),
  color: z.string().trim().max(20),
  country: z.string().trim().max(2),
  type: z.enum(FINANCE_INSTITUTION_TYPES),
  shortName: z.string().trim().max(40),
  sortOrder: z.string().trim().max(4),
  domain: z.string().trim().max(253),
})

export type InstitutionFormValues = z.infer<typeof institutionSchema>

function fromPrefill(
  prefill: Partial<InstitutionFormValues>
): InstitutionFormValues {
  return {
    name: prefill.name ?? "",
    color: prefill.color ?? "",
    country: prefill.country ?? DEFAULT_INSTITUTION_COUNTRY,
    type: prefill.type ?? DEFAULT_INSTITUTION_TYPE,
    shortName: prefill.shortName ?? "",
    sortOrder: prefill.sortOrder ?? DEFAULT_INSTITUTION_SORT_ORDER,
    domain: prefill.domain ?? "",
  }
}

function fromInstitution(
  institution: FinanceInstitution,
  prefill: Partial<InstitutionFormValues>
): InstitutionFormValues {
  const prefillValues = fromPrefill(prefill)
  return {
    name: institution.name,
    color: institution.color ?? prefillValues.color,
    country: institution.country ?? prefillValues.country,
    type: institution.type ?? prefillValues.type,
    shortName: institution.shortName ?? prefillValues.shortName,
    sortOrder:
      institution.sortOrder === undefined
        ? prefillValues.sortOrder
        : String(institution.sortOrder),
    domain: institution.domain ?? prefillValues.domain,
  }
}

/** El catálogo solo trae lo que la institución ya conoce; lo demás va vacío. */
export function catalogEntryFormValues(
  entry: InstitutionCatalogEntry
): InstitutionFormValues {
  return {
    name: catalogEntryDisplayName(entry),
    color: entry.color ?? "",
    country: entry.country,
    type: entry.type,
    shortName: entry.shortName,
    sortOrder: DEFAULT_INSTITUTION_SORT_ORDER,
    domain: entry.domain ?? "",
  }
}

/**
 * Marca del buscador: si está en el catálogo manda su tipo; si no, el grupo
 * abierto en ese momento deja de forzar siempre banco.
 */
export function brandFormValues(
  brand: InstitutionCatalogBrand,
  entry: InstitutionCatalogEntry | null,
  fallbackType: InstitutionCatalogFilter
): InstitutionFormValues {
  if (entry) {
    return catalogEntryFormValues(entry)
  }
  return fromPrefill({
    name: brand.name,
    domain: brand.domain,
    type: fallbackType,
  })
}

/** La institución guardada manda; el correo solo rellena lo que le falta. */
export function toInstitutionFormValues(
  institution: FinanceInstitution | null,
  prefill: Partial<InstitutionFormValues> = {}
): InstitutionFormValues {
  if (!institution) {
    return fromPrefill(prefill)
  }
  return fromInstitution(institution, prefill)
}
