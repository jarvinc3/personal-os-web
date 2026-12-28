import type { FinanceInstitutionCatalogEntry } from "@/src/modules/finance/shared/types/entities.types"
import { foldSearchText } from "@/src/shared/lib/format/search-text"

export type InstitutionCatalogEntry = FinanceInstitutionCatalogEntry

export const INSTITUTION_CATALOG_FILTERS = [
  { value: "bank", label: "Bancos" },
  { value: "credit_union", label: "Cooperativas" },
  { value: "broker", label: "Fondos e inversiones" },
  { value: "digital_wallet", label: "Billeteras y fintech" },
] as const

export type InstitutionCatalogFilter =
  (typeof INSTITUTION_CATALOG_FILTERS)[number]["value"]

export type InstitutionCatalogBrand = {
  name: string
  domain: string
}

export function catalogEntryDisplayName(
  entry: Pick<InstitutionCatalogEntry, "name" | "shortName">
): string {
  return entry.shortName.trim() || entry.name
}

export function filterCatalog(
  entries: readonly InstitutionCatalogEntry[],
  filter: InstitutionCatalogFilter
): InstitutionCatalogEntry[] {
  return entries.filter((entry) => entry.type === filter)
}

function normalizeDomain(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/^www\./, "")
}

function catalogDomains(entry: InstitutionCatalogEntry): string[] {
  return [entry.domain, ...entry.emailDomains].filter(
    (domain): domain is string => Boolean(domain && domain.trim())
  )
}

/** Match del buscador de marcas contra la entrada del catálogo global. */
export function findCatalogEntryByBrand(
  entries: readonly InstitutionCatalogEntry[],
  brand: InstitutionCatalogBrand
): InstitutionCatalogEntry | null {
  const domain = normalizeDomain(brand.domain)
  if (domain) {
    const byDomain = entries.find((entry) =>
      catalogDomains(entry).some(
        (candidate) => normalizeDomain(candidate) === domain
      )
    )
    if (byDomain) {
      return byDomain
    }
  }
  const name = foldSearchText(brand.name)
  if (!name) {
    return null
  }
  return (
    entries.find(
      (entry) =>
        foldSearchText(entry.shortName) === name ||
        foldSearchText(entry.name) === name
    ) ?? null
  )
}
