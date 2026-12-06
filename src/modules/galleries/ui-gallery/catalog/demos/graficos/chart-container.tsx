import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  XAxis,
} from "recharts"

import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  ChartConfig,
} from "@/src/shared/components/ui/chart"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

const MONTHLY_SPEND = [
  { month: "ago", amount: 4200 },
  { month: "sep", amount: 5100 },
  { month: "oct", amount: 3850 },
] as const

const SPEND_CHART_CONFIG = {
  amount: { label: "Gasto", color: "var(--chart-1)" },
} satisfies ChartConfig

const SPEND_SHARE = [
  { name: "ago", amount: 4200 },
  { name: "sep", amount: 1800 },
  { name: "oct", amount: 900 },
] as const

const SHARE_CONFIG = {
  ago: { label: "Ago", color: "var(--chart-1)" },
  sep: { label: "Sep", color: "var(--chart-2)" },
  oct: { label: "Oct", color: "var(--chart-3)" },
} satisfies ChartConfig

const SPEND_SERIES = [
  { month: "ago", spent: 4200, budget: 5000 },
  { month: "sep", spent: 5100, budget: 5000 },
  { month: "oct", spent: 3850, budget: 5000 },
] as const

const AMOUNT_CONFIG = {
  amount: { label: "Gasto", color: "var(--chart-1)" },
} satisfies ChartConfig

const SERIES_CONFIG = {
  spent: { label: "Gasto", color: "var(--chart-1)" },
  budget: { label: "Presupuesto", color: "var(--chart-2)" },
} satisfies ChartConfig

const CHART_MARGIN = { left: 8, right: 8 }

const AXIS_PADDING = { left: 12, right: 12 }

export const chartContainerDemos: readonly GalleryDemoItem[] = [
  {
    label: "Barras con tooltip y colores del tema",
    code: `
<ChartContainer
  config={SPEND_CHART_CONFIG}
  className="aspect-[2/1] w-full"
>
  <BarChart data={MONTHLY_SPEND}>
    <XAxis dataKey="month" tickLine={false} axisLine={false} />
    <ChartTooltip content={<ChartTooltipContent />} />
    <Bar dataKey="amount" fill="var(--color-amount)" radius={4} />
  </BarChart>
</ChartContainer>
`,
    node: (
      <ChartContainer
        config={SPEND_CHART_CONFIG}
        className="aspect-[2/1] w-full"
      >
        <BarChart data={MONTHLY_SPEND}>
          <XAxis dataKey="month" tickLine={false} axisLine={false} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar dataKey="amount" fill="var(--color-amount)" radius={4} />
        </BarChart>
      </ChartContainer>
    ),
  },
]

export const chartContainerVariantDemos: GalleryVariantGroupDemos = {
  config: [
    {
      label: "label y color por serie",
      node: (
        <ChartContainer
          config={SERIES_CONFIG}
          className="aspect-[2/1] w-full max-w-xs"
        >
          <BarChart data={SPEND_SERIES} margin={CHART_MARGIN}>
            <XAxis dataKey="month" tickLine={false} axisLine={false} />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar dataKey="spent" fill="var(--color-spent)" radius={4} />
            <Bar dataKey="budget" fill="var(--color-budget)" radius={4} />
          </BarChart>
        </ChartContainer>
      ),
    },
  ],
  tipo: [
    {
      label: "bar",
      node: (
        <ChartContainer
          config={AMOUNT_CONFIG}
          className="aspect-[2/1] w-full max-w-xs"
        >
          <BarChart data={MONTHLY_SPEND} margin={CHART_MARGIN}>
            <XAxis dataKey="month" tickLine={false} axisLine={false} />
            <Bar dataKey="amount" fill="var(--color-amount)" radius={4} />
          </BarChart>
        </ChartContainer>
      ),
    },
    {
      label: "line",
      node: (
        <ChartContainer
          config={AMOUNT_CONFIG}
          className="aspect-[2/1] w-full max-w-xs"
        >
          <LineChart data={MONTHLY_SPEND} margin={CHART_MARGIN}>
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              padding={AXIS_PADDING}
            />
            <Line
              dataKey="amount"
              stroke="var(--color-amount)"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ChartContainer>
      ),
    },
    {
      label: "area",
      node: (
        <ChartContainer
          config={AMOUNT_CONFIG}
          className="aspect-[2/1] w-full max-w-xs"
        >
          <AreaChart data={MONTHLY_SPEND} margin={CHART_MARGIN}>
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              padding={AXIS_PADDING}
            />
            <Area
              dataKey="amount"
              stroke="var(--color-amount)"
              fill="var(--color-amount)"
              fillOpacity={0.25}
            />
          </AreaChart>
        </ChartContainer>
      ),
    },
    {
      label: "pie",
      node: (
        <ChartContainer config={SHARE_CONFIG} className="aspect-square size-40">
          <PieChart>
            <Pie
              data={SPEND_SHARE}
              dataKey="amount"
              nameKey="name"
              innerRadius={28}
              outerRadius={60}
            >
              {SPEND_SHARE.map((slice) => (
                <Cell key={slice.name} fill={`var(--color-${slice.name})`} />
              ))}
            </Pie>
          </PieChart>
        </ChartContainer>
      ),
    },
  ],
}
