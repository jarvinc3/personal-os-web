import Link from "next/link"

import {
  Source,
  Sources,
  SourcesContent,
  SourcesTrigger,
} from "@/src/shared/components/ai-elements/sources"
import { APP_ROUTES } from "@/src/shared/constants/app-routes"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const sourcesDemos: readonly GalleryDemoItem[] = [
  {
    label: "Una fuente con disparador",
    code: `
<Sources>
  <SourcesTrigger count={1} />
  <SourcesContent>
    <Source
      href="/intelligence"
      title="Cargo en tu tarjeta"
      description="alertas@banco.test · 2 dic 2026"
    />
  </SourcesContent>
</Sources>
`,
    node: (
      <Sources>
        <SourcesTrigger count={1} />
        <SourcesContent>
          <Source
            render={<Link href={APP_ROUTES.app.intelligence} />}
            href={APP_ROUTES.app.intelligence}
            title="Cargo en tu tarjeta"
            description="alertas@banco.test · 2 dic 2026"
          />
        </SourcesContent>
      </Sources>
    ),
  },
  {
    label: "Una fuente sin disparador",
    code: `
<Sources>
  <SourcesContent>
    <Source
      href="/intelligence"
      title="Cargo en tu tarjeta"
      description="alertas@banco.test · 2 dic 2026"
    />
  </SourcesContent>
</Sources>
`,
    node: (
      <Sources defaultOpen>
        <SourcesContent>
          <Source
            render={<Link href={APP_ROUTES.app.intelligence} />}
            href={APP_ROUTES.app.intelligence}
            title="Cargo en tu tarjeta"
            description="alertas@banco.test · 2 dic 2026"
          />
        </SourcesContent>
      </Sources>
    ),
  },
  {
    label: "Varias fuentes",
    code: `
<Sources>
  <SourcesTrigger count={2} />
  <SourcesContent>
    <Source
      href="/intelligence"
      title="Cargo en tu tarjeta"
      description="alertas@banco.test · 2 dic 2026"
    />
    <Source
      href="/intelligence"
      title="Tu pago de la luz"
      description="facturacion@energia.test · 4 dic 2026"
    />
  </SourcesContent>
</Sources>
`,
    node: (
      <Sources>
        <SourcesTrigger count={2} />
        <SourcesContent>
          <Source
            render={<Link href={APP_ROUTES.app.intelligence} />}
            href={APP_ROUTES.app.intelligence}
            title="Cargo en tu tarjeta"
            description="alertas@banco.test · 2 dic 2026"
          />
          <Source
            render={<Link href={APP_ROUTES.app.intelligence} />}
            href={APP_ROUTES.app.intelligence}
            title="Tu pago de la luz"
            description="facturacion@energia.test · 4 dic 2026"
          />
        </SourcesContent>
      </Sources>
    ),
  },
]

export const sourcesVariantDemos: GalleryVariantGroupDemos = {
  count: [
    {
      label: "Una fuente",
      node: (
        <Sources defaultOpen>
          <SourcesTrigger count={1} />
          <SourcesContent>
            <Source
              href={APP_ROUTES.app.intelligence}
              title="Cargo en tu tarjeta"
              description="alertas@banco.test · 2 dic 2026"
            />
          </SourcesContent>
        </Sources>
      ),
    },
    {
      label: "Varias fuentes",
      node: (
        <Sources defaultOpen>
          <SourcesTrigger count={3} />
          <SourcesContent>
            <Source
              href={APP_ROUTES.app.intelligence}
              title="Cargo en tu tarjeta"
              description="alertas@banco.test · 2 dic 2026"
            />
            <Source
              href={APP_ROUTES.app.intelligence}
              title="Tu pago de la luz"
              description="facturacion@energia.test · 4 dic 2026"
            />
            <Source
              href={APP_ROUTES.app.intelligence}
              title="Resumen de diciembre"
              description="notificaciones@banco.test · 6 dic 2026"
            />
          </SourcesContent>
        </Sources>
      ),
    },
  ],
  trigger: [
    {
      label: "Con disparador",
      node: (
        <Sources>
          <SourcesTrigger count={1} />
          <SourcesContent>
            <Source
              href={APP_ROUTES.app.intelligence}
              title="Cargo en tu tarjeta"
              description="alertas@banco.test · 2 dic 2026"
            />
          </SourcesContent>
        </Sources>
      ),
    },
    {
      label: "Sin disparador y a la vista",
      node: (
        <Sources defaultOpen>
          <SourcesContent>
            <Source
              href={APP_ROUTES.app.intelligence}
              title="Cargo en tu tarjeta"
              description="alertas@banco.test · 2 dic 2026"
            />
          </SourcesContent>
        </Sources>
      ),
    },
  ],
}
