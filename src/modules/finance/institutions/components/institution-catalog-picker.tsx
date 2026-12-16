"use client"

import {
  InstitutionWalletCard,
  buildPlainInstitutionCard,
} from "@/src/modules/finance/products"
import { brandPreviewUrl } from "@/src/modules/finance/shared/components/brand-logo"
import { BrandPicker } from "@/src/modules/finance/shared/components/brand-picker"
import { FINANCE_INSTITUTION_TYPE_LABEL } from "@/src/modules/finance/shared/constants/catalog"
import { countryName } from "@/src/modules/finance/shared/lib/accounts/countries"
import {
  INSTITUTION_CATALOG_FILTERS,
  POPULAR_INSTITUTIONS,
  filterCatalog,
  type InstitutionCatalogEntry,
  type InstitutionCatalogFilter,
} from "@/src/modules/finance/institutions/lib/institution-catalog"
import { ACCENT_FALLBACK_COLOR } from "@/src/shared/lib/format/accent-gradient"
import { Button } from "@/src/shared/components/ui/button"
import { Card } from "@/src/shared/components/ui/card"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/src/shared/components/ui/toggle-group"
import { PencilIcon } from "lucide-react"

type InstitutionCatalogPickerProps = {
  filter: InstitutionCatalogFilter
  onFilterChange: (filter: InstitutionCatalogFilter) => void
  onSelectEntry: (entry: InstitutionCatalogEntry) => void
  onStartBlank: () => void
}

function catalogEntryCard(entry: InstitutionCatalogEntry) {
  return buildPlainInstitutionCard({
    name: entry.name,
    color: entry.color || ACCENT_FALLBACK_COLOR,
    logoUrl: brandPreviewUrl(entry.domain),
  })
}

function catalogEntryMeta(entry: InstitutionCatalogEntry): string {
  return `${FINANCE_INSTITUTION_TYPE_LABEL[entry.type]} · ${countryName(entry.country)}`
}

export function InstitutionCatalogPicker({
  filter,
  onFilterChange,
  onSelectEntry,
  onStartBlank,
}: InstitutionCatalogPickerProps) {
  return (
    <div className="flex flex-col gap-4 pb-4">
      <Card className="bg-card p-3">
        <BrandPicker
          onSelect={(brand) =>
            onSelectEntry({
              name: brand.name,
              domain: brand.domain,
              type: "bank",
              country: "DO",
              color: "",
            })
          }
        />
      </Card>
      <ToggleGroup
        value={[filter]}
        onValueChange={(next) => {
          if (next.length > 0) {
            onFilterChange(next[0])
          }
        }}
        variant="outline"
        size="lg"
        aria-label="Filtrar instituciones"
        className="w-full flex-wrap"
      >
        {INSTITUTION_CATALOG_FILTERS.map((item) => (
          <ToggleGroupItem
            key={item.value}
            value={item.value}
            className="h-9 rounded-full border-border bg-card px-4 aria-pressed:border-primary aria-pressed:bg-primary/15 aria-pressed:font-medium aria-pressed:text-foreground aria-pressed:hover:bg-primary/15"
          >
            {item.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <div className="flex flex-col gap-2">
        {filterCatalog(POPULAR_INSTITUTIONS, filter).map((entry) => (
          <InstitutionWalletCard
            key={entry.domain}
            card={catalogEntryCard(entry)}
            variant="compact"
            detail="none"
            meta={catalogEntryMeta(entry)}
            onPress={() => onSelectEntry(entry)}
          />
        ))}
      </div>
      <Button
        type="button"
        variant="outline"
        className="h-11 w-full"
        onClick={onStartBlank}
      >
        <PencilIcon className="size-4 shrink-0" />
        Otra institución
      </Button>
    </div>
  )
}
