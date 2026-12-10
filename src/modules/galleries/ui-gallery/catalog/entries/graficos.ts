import { graficosUsageDocs } from "@/src/modules/galleries/ui-gallery/catalog/entries/graficos-usage"
import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const graficosDocs: readonly GalleryComponentMeta[] = [
  ...graficosUsageDocs,
  {
    id: "progress-ring",
    name: "ProgressRing",
    category: "graficos",
    kind: "domain",
    description:
      "Anillo de una sola medida con diámetro, grosor, valor y color.",
    whenToUse:
      "El avance de una meta, un presupuesto o un ciclo dentro de una card o un detalle.",
    whenNotToUse:
      "Varios segmentos: DonutChart o RadialBarChart. Una barra de progreso lineal: ProgressChart.",
    importPath: "@/src/shared/components/data-display/progress-ring",
    snippet: `import { ProgressRing } from "@/src/shared/components/data-display/progress-ring"

<ProgressRing value={70} size={56} thickness={4} arcClassName="stroke-success">
  <span className="tabular-nums">70%</span>
</ProgressRing>`,
    subcomponents: [],
    anatomy: [{ name: "ProgressRing" }],
    variants: [
      { name: "value", values: "0 a 100; fuera de rango se recorta" },
      {
        name: "arcClassName / color",
        values: "token del tema o acento de entidad",
      },
    ],
    props: [
      {
        name: "value",
        type: "number",
        description: "Porcentaje de avance.",
      },
      {
        name: "size / thickness",
        type: "number",
        description: "Diámetro y grosor en px.",
      },
      {
        name: "arcClassName / color",
        type: "string",
        description: "Color del arco; color gana sobre la clase.",
      },
      {
        name: "children",
        type: "ReactNode",
        description: "Contenido del centro, como el porcentaje.",
      },
    ],
  },
  {
    id: "subscription-progress-ring",
    name: "SubscriptionProgressRing",
    category: "graficos",
    kind: "domain",
    description:
      "Anillo que rodea la marca de una suscripción y pinta el avance de su ciclo.",
    whenToUse: "La marca de una suscripción con su ciclo consumido.",
    whenNotToUse: "Un avance sin marca: ProgressRing.",
    importPath: "@/src/modules/finance/subscriptions",
    snippet: `import { SubscriptionProgressRing } from "@/src/modules/finance/subscriptions"

<SubscriptionProgressRing percent={85} size={40} tone="warning">
  <BrandLogo name={name} size={40} />
</SubscriptionProgressRing>`,
    subcomponents: [],
    anatomy: [
      { name: "SubscriptionProgressRing", children: [{ name: "BrandLogo" }] },
    ],
    variants: [
      { name: "tone", values: "default, warning" },
      { name: "size", values: "40, 24" },
    ],
    props: [
      {
        name: "percent",
        type: "number",
        description: "Avance del ciclo.",
      },
      {
        name: "tone",
        type: "string",
        description: "Color de aviso cuando el ciclo está por vencer.",
      },
      {
        name: "size",
        type: "number",
        description: "Diámetro del anillo y de la marca.",
      },
    ],
  },
]
