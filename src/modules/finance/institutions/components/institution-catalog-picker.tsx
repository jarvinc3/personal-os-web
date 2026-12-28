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
  catalogEntryDisplayName,
  filterCatalog,
  type InstitutionCatalogBrand,
  type InstitutionCatalogEntry,
  type InstitutionCatalogFilter,
} from "@/src/modules/finance/institutions/lib/institution-catalog"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { ACCENT_FALLBACK_COLOR } from "@/src/shared/lib/format/accent-gradient"
import { Button } from "@/src/shared/components/ui/button"
import { Card } from "@/src/shared/components/ui/card"
import {
  EMPTY_COMPACT_CLASS_NAME,
  Empty,
  EmptyHeader,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import { Spinner } from "@/src/shared/components/ui/spinner"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/src/shared/components/ui/toggle-group"
import { PencilIcon } from "lucide-react"

type InstitutionCatalogPickerProps = {
  entries: readonly InstitutionCatalogEntry[]
  filter: InstitutionCatalogFilter
  onFilterChange: (filter: InstitutionCatalogFilter) => void
  onSelectEntry: (entry: InstitutionCatalogEntry) => void
  onSelectBrand: (brand: InstitutionCatalogBrand) => void
  onStartBlank: () => void
  pending?: boolean
  errorMessage?: string | null
  onRetry?: () => void
}

function catalogEntryCard(entry: InstitutionCatalogEntry) {
  return buildPlainInstitutionCard({
    name: catalogEntryDisplayName(entry),
    color: entry.color || ACCENT_FALLBACK_COLOR,
    logoUrl: brandPreviewUrl(entry.domain ?? ""),
  })
}

function catalogEntryMeta(entry: InstitutionCatalogEntry): string {
  return `${FINANCE_INSTITUTION_TYPE_LABEL[entry.type]} · ${countryName(entry.country)}`
}

function CatalogResults({
  visible,
  pending,
  errorMessage,
  onRetry,
  onSelectEntry,
}: {
  visible: InstitutionCatalogEntry[]
  pending: boolean
  errorMessage: string | null
  onRetry?: () => void
  onSelectEntry: (entry: InstitutionCatalogEntry) => void
}) {
  if (errorMessage) {
    return (
      <ErrorState
        message={errorMessage}
        onRetry={onRetry}
        isRetrying={pending}
      />
    )
  }
  if (pending) {
    return (
      <div className="flex justify-center py-8">
        <Spinner />
      </div>
    )
  }
  if (visible.length === 0) {
    return (
      <Empty className={EMPTY_COMPACT_CLASS_NAME}>
        <EmptyHeader>
          <EmptyTitle>No hay instituciones en este grupo</EmptyTitle>
        </EmptyHeader>
      </Empty>
    )
  }
  return (
    <div className="flex flex-col gap-2">
      {visible.map((entry) => (
        <InstitutionWalletCard
          key={entry.id}
          card={catalogEntryCard(entry)}
          variant="compact"
          detail="none"
          meta={catalogEntryMeta(entry)}
          onPress={() => onSelectEntry(entry)}
        />
      ))}
    </div>
  )
}

export function InstitutionCatalogPicker({
  entries,
  filter,
  onFilterChange,
  onSelectEntry,
  onSelectBrand,
  onStartBlank,
  pending = false,
  errorMessage = null,
  onRetry,
}: InstitutionCatalogPickerProps) {
  const visible = filterCatalog(entries, filter)

  return (
    <div className="flex flex-col gap-4 pb-4">
      <Card className="bg-card p-3">
        <BrandPicker
          placeholder="Buscar institución o marca"
          onSelect={onSelectBrand}
        />
      </Card>
      <ToggleGroup
        value={[filter]}
        onValueChange={(next) => {
          if (next.length > 0) {
            onFilterChange(next[0] as InstitutionCatalogFilter)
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
      <CatalogResults
        visible={visible}
        pending={pending}
        errorMessage={errorMessage}
        onRetry={onRetry}
        onSelectEntry={onSelectEntry}
      />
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
