import {
  ArrowDownLeftIcon,
  CalendarDaysIcon,
  ClockIcon,
  InboxIcon,
  MailSearchIcon,
  ScaleIcon,
} from "lucide-react"

import { FinanceHero } from "@/src/modules/finance/shared/components/layout/finance-hero"
import { FinanceHeroActions } from "@/src/modules/finance/shared/components/layout/finance-hero-actions"
import { FinanceHeroHeading } from "@/src/modules/finance/shared/components/layout/finance-hero-heading"
import { FinanceHeroShortcut } from "@/src/modules/finance/shared/components/layout/finance-hero-shortcut"
import { FinanceHeroTotal } from "@/src/modules/finance/shared/components/layout/finance-hero-total"
import { simulatedTap } from "@/src/modules/galleries/ui-gallery/simulated-tap"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const financeHeroDemos: readonly GalleryDemoItem[] = [
  {
    label: "Patrimonio con atajos de pendientes",
    code: `
<div className="w-full max-w-sm overflow-hidden rounded-2xl border border-border">
  <FinanceHero>
    <FinanceHeroHeading label="Patrimonio neto" />
    <FinanceHeroTotal
      href="/finance/wealth"
      ariaLabel="Ver desglose del patrimonio"
    >
      +RD$ 1,250,000.00
    </FinanceHeroTotal>
    <FinanceHeroActions label="Pendientes">
      <FinanceHeroShortcut
        href="/finance/products/email-proposals"
        icon={MailSearchIcon}
        label="Propuestas"
        count={3}
      />
      <FinanceHeroShortcut
        icon={ScaleIcon}
        label="Sin conciliar"
        tone="warning"
        count={1}
        onPress={() => simulatedTap("Sin conciliar")}
      />
    </FinanceHeroActions>
  </FinanceHero>
</div>
`,
    node: (
      <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-border">
        <FinanceHero>
          <FinanceHeroHeading label="Patrimonio neto" />
          <FinanceHeroTotal
            href="/finance/wealth"
            ariaLabel="Ver desglose del patrimonio"
          >
            +RD$ 1,250,000.00
          </FinanceHeroTotal>
          <FinanceHeroActions label="Pendientes">
            <FinanceHeroShortcut
              href="/finance/products/email-proposals"
              icon={MailSearchIcon}
              label="Propuestas"
              count={3}
            />
            <FinanceHeroShortcut
              icon={ScaleIcon}
              label="Sin conciliar"
              tone="warning"
              count={1}
              onPress={() => simulatedTap("Sin conciliar")}
            />
          </FinanceHeroActions>
        </FinanceHero>
      </div>
    ),
  },
  {
    label: "Gasto mensual con cuatro atajos",
    code: `
<div className="w-full max-w-sm overflow-hidden rounded-2xl border border-border">
  <FinanceHero>
    <FinanceHeroHeading
      label="Gasto mensual"
      icon={<RepeatIcon className="size-4 text-success" aria-hidden />}
    />
    <FinanceHeroTotal>RD$ 12,000.00</FinanceHeroTotal>
    <FinanceHeroActions label="Atajos de Suscripciones">
      <FinanceHeroShortcut
        icon={ClockIcon}
        label="Próximos"
        tone="warning"
        dot
        onPress={() => simulatedTap("Próximos")}
      />
      <FinanceHeroShortcut
        icon={InboxIcon}
        label="Detectados"
        tone="info"
        count={2}
        onPress={() => simulatedTap("Detectados")}
      />
      <FinanceHeroShortcut
        icon={CalendarDaysIcon}
        label="Calendario"
        href="/finance/subscriptions/calendar"
      />
    </FinanceHeroActions>
  </FinanceHero>
</div>
`,
    node: (
      <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-border">
        <FinanceHero>
          <FinanceHeroHeading label="Gasto mensual" />
          <FinanceHeroTotal>RD$ 12,000.00</FinanceHeroTotal>
          <FinanceHeroActions label="Atajos de Suscripciones">
            <FinanceHeroShortcut
              icon={ClockIcon}
              label="Próximos"
              tone="warning"
              dot
              onPress={() => simulatedTap("Próximos")}
            />
            <FinanceHeroShortcut
              icon={InboxIcon}
              label="Detectados"
              tone="info"
              count={2}
              onPress={() => simulatedTap("Detectados")}
            />
            <FinanceHeroShortcut
              icon={CalendarDaysIcon}
              label="Calendario"
              href="/finance/subscriptions/calendar"
            />
          </FinanceHeroActions>
        </FinanceHero>
      </div>
    ),
  },
]

export const financeHeroVariantDemos: GalleryVariantGroupDemos = {
  corner: [
    {
      label: "sin control",
      node: (
        <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-border">
          <FinanceHero>
            <FinanceHeroHeading label="Patrimonio neto" />
            <FinanceHeroTotal>+RD$ 1,250,000.00</FinanceHeroTotal>
          </FinanceHero>
        </div>
      ),
    },
    {
      label: "con botón en la esquina",
      node: (
        <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-border">
          <FinanceHero
            corner={
              <button
                type="button"
                className="rounded-full border border-border px-2 text-xs"
              >
                DOP
              </button>
            }
          >
            <FinanceHeroHeading label="Patrimonio neto" />
            <FinanceHeroTotal>+RD$ 1,250,000.00</FinanceHeroTotal>
          </FinanceHero>
        </div>
      ),
    },
  ],
  total: [
    {
      label: "cifra suelta",
      node: (
        <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-border">
          <FinanceHero>
            <FinanceHeroTotal>RD$ 12,000.00</FinanceHeroTotal>
          </FinanceHero>
        </div>
      ),
    },
    {
      label: "enlace a otra vista",
      node: (
        <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-border">
          <FinanceHero>
            <FinanceHeroTotal
              href="/finance/wealth"
              ariaLabel="Ver desglose del patrimonio"
            >
              +RD$ 1,250,000.00
            </FinanceHeroTotal>
          </FinanceHero>
        </div>
      ),
    },
  ],
  shortcut: [
    {
      label: "enlace",
      node: (
        <FinanceHeroShortcut
          href="/finance/wealth"
          icon={MailSearchIcon}
          label="Propuestas"
        />
      ),
    },
    {
      label: "botón con contador",
      node: (
        <FinanceHeroShortcut
          icon={ScaleIcon}
          label="Sin conciliar"
          tone="warning"
          count={2}
          onPress={() => simulatedTap("Sin conciliar")}
        />
      ),
    },
    {
      label: "botón con punto",
      node: (
        <FinanceHeroShortcut
          icon={ClockIcon}
          label="Próximos"
          tone="warning"
          dot
          onPress={() => simulatedTap("Próximos")}
        />
      ),
    },
  ],
  tone: [
    {
      label: "default",
      node: (
        <FinanceHeroShortcut
          icon={MailSearchIcon}
          label="Propuestas"
          onPress={() => simulatedTap("Propuestas")}
        />
      ),
    },
    {
      label: "success",
      node: (
        <FinanceHeroShortcut
          icon={ArrowDownLeftIcon}
          label="Ingreso"
          tone="success"
          onPress={() => simulatedTap("Ingreso")}
        />
      ),
    },
    {
      label: "warning",
      node: (
        <FinanceHeroShortcut
          icon={ScaleIcon}
          label="Sin conciliar"
          tone="warning"
          count={2}
          onPress={() => simulatedTap("Sin conciliar")}
        />
      ),
    },
    {
      label: "danger",
      node: (
        <FinanceHeroShortcut
          icon={ScaleIcon}
          label="Descuadres"
          tone="danger"
          count={1}
          onPress={() => simulatedTap("Descuadres")}
        />
      ),
    },
    {
      label: "info",
      node: (
        <FinanceHeroShortcut
          icon={InboxIcon}
          label="Detectados"
          tone="info"
          count={3}
          onPress={() => simulatedTap("Detectados")}
        />
      ),
    },
  ],
}
