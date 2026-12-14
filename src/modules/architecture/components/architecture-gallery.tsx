"use client"

import { useMemo, useState } from "react"
import {
  BookOpenTextIcon,
  CalendarDaysIcon,
  ExternalLinkIcon,
  GitBranchIcon,
  LandmarkIcon,
  LayoutGridIcon,
  MonitorIcon,
  SearchIcon,
  SearchXIcon,
  ServerIcon,
  XIcon,
} from "lucide-react"

import {
  ARCHITECTURE_GROUP_LABELS,
  ARCHITECTURE_GROUP_ORDER,
  ARCHITECTURE_TYPE_LABELS,
} from "@/src/modules/architecture/constants/architecture"
import {
  filterArchitectureDiagrams,
  toArchitectureGroupFilter,
} from "@/src/modules/architecture/lib/architecture-catalog"
import { SettingsSecondaryPage } from "@/src/modules/settings/components/layout/settings-secondary-page"
import { Button } from "@/src/shared/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/src/shared/components/ui/empty"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/src/shared/components/ui/item"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/src/shared/components/ui/toggle-group"
import type {
  ArchitectureDiagram,
  ArchitectureGroup,
} from "@/src/modules/architecture/types/architecture.types"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"

const GROUP_ICONS = {
  web: MonitorIcon,
  back: ServerIcon,
  finance: LandmarkIcon,
} as const

type GroupFilter = ArchitectureGroup | "all"

const GROUP_FILTER_OPTIONS: { value: GroupFilter; label: string }[] = [
  { value: "all", label: "Todos" },
  ...ARCHITECTURE_GROUP_ORDER.map((group) => ({
    value: group,
    label: ARCHITECTURE_GROUP_LABELS[group],
  })),
]

function shortRevision(revision: string): string {
  return revision.slice(0, 7)
}

function formatUpdatedAt(updatedAt: string): string {
  const [year, month, day] = updatedAt.split("-")
  return `${day}/${month}/${year.slice(2)}`
}

function ArchitectureDiagramRow({ diagram }: { diagram: ArchitectureDiagram }) {
  const GroupIcon = GROUP_ICONS[diagram.group]

  return (
    <Item className="items-start">
      <ItemMedia variant="icon">
        <GroupIcon aria-hidden="true" />
      </ItemMedia>
      <ItemContent className="min-w-0 gap-1">
        <ItemTitle>{diagram.title}</ItemTitle>
        <ItemDescription>{diagram.description}</ItemDescription>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-[0.7rem] text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <LayoutGridIcon className="size-3.5" aria-hidden="true" />
            {ARCHITECTURE_TYPE_LABELS[diagram.type]}
          </span>
          <span className="inline-flex items-center gap-1">
            <GitBranchIcon className="size-3.5" aria-hidden="true" />
            {diagram.sourceRepo}@{shortRevision(diagram.sourceRevision)}
          </span>
          <span className="inline-flex items-center gap-1">
            <CalendarDaysIcon className="size-3.5" aria-hidden="true" />
            {formatUpdatedAt(diagram.updatedAt)}
          </span>
        </div>
      </ItemContent>
      <ItemActions>
        <Button
          variant="outline"
          size="sm"
          render={
            <a
              href={APP_ROUTES.app.settingsArchitectureView(diagram.slug)}
              target="_blank"
              rel="noopener noreferrer"
            />
          }
        >
          <ExternalLinkIcon aria-hidden="true" />
          Abrir
        </Button>
      </ItemActions>
    </Item>
  )
}

type ArchitectureGalleryProps = {
  diagrams: readonly ArchitectureDiagram[]
}

/** Galería de diagramas: filtro por familia, búsqueda y apertura en otra pestaña. */
export function ArchitectureGallery({ diagrams }: ArchitectureGalleryProps) {
  const [group, setGroup] = useState<GroupFilter>("all")
  const [query, setQuery] = useState("")

  const visible = useMemo(
    () =>
      filterArchitectureDiagrams(diagrams, {
        group: toArchitectureGroupFilter(group),
        query,
      }),
    [diagrams, group, query]
  )

  return (
    <SettingsSecondaryPage title="Arquitectura">
      <p className="text-sm text-muted-foreground">
        Diagramas del sistema generados con Archify. Cada uno abre en una
        pestaña nueva y funciona sin conexión.
      </p>

      <InputGroup className="h-10">
        <InputGroupAddon align="inline-start">
          <SearchIcon className="text-muted-foreground" aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar por título o descripción"
          aria-label="Buscar diagramas"
          autoComplete="off"
        />
      </InputGroup>

      <ToggleGroup
        value={[group]}
        onValueChange={(next) => {
          const [first] = next
          if (first === undefined) {
            return
          }
          setGroup(first as GroupFilter)
        }}
        variant="outline"
        size="sm"
        aria-label="Filtrar por grupo"
        className="w-full flex-wrap"
      >
        {GROUP_FILTER_OPTIONS.map((option) => {
          const Icon =
            option.value === "all"
              ? BookOpenTextIcon
              : GROUP_ICONS[option.value]
          return (
            <ToggleGroupItem
              key={option.value}
              value={option.value}
              className="flex-1 rounded-full"
            >
              <Icon aria-hidden="true" />
              {option.label}
            </ToggleGroupItem>
          )
        })}
      </ToggleGroup>

      <div className="flex flex-col gap-1">
        {visible.map((diagram) => (
          <ArchitectureDiagramRow key={diagram.slug} diagram={diagram} />
        ))}
      </div>

      {visible.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchXIcon aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>Sin diagramas</EmptyTitle>
            <EmptyDescription>
              Ningún diagrama coincide con «{query}» en este grupo.
            </EmptyDescription>
          </EmptyHeader>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setQuery("")
              setGroup("all")
            }}
          >
            <XIcon aria-hidden="true" />
            Limpiar filtros
          </Button>
        </Empty>
      ) : null}

      <p className="text-xs text-muted-foreground">
        {visible.length} de {diagrams.length} diagramas.
      </p>
    </SettingsSecondaryPage>
  )
}
