import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const monthPickerDoc: GalleryComponentMeta = {
  id: "month-picker",
  name: "MonthPicker",
  category: "selectores",
  kind: "domain",
  description:
    "Calendario para elegir una fecha: cabecera de mes o semana, casillas de días y una hoja con ruedas de día, mes y año.",
  whenToUse:
    "Una vista o un campo que necesita un calendario para moverse por días, semanas o meses y marcar días con contenido.",
  whenNotToUse:
    "Elegir solo un mes en un formulario: FinanceDateField con su rueda. Una tira de meses sin días: FinanceMonthPicker.",
  importPath: "@/src/shared/components/forms/month-picker",
  snippet: `import { MonthPicker } from "@/src/shared/components/forms/month-picker"

<MonthPicker
  value={date}
  onChange={setDate}
  onConfirm={setDate}
  locale={locale}
  variant="month"
  getDayItems={(day) => eventosDelDia(day)}
  indicator="avatars"
/>`,
  subcomponents: [],
  anatomy: [
    {
      name: "MonthPicker",
      children: [
        { name: "MonthPickerHeader", children: [{ name: "Button" }] },
        {
          name: "MonthPickerCalendar",
          children: [{ name: "MonthPickerDayCell" }],
        },
        {
          name: "MonthPickerSheet",
          children: [
            { name: "Drawer" },
            { name: "SheetHeader" },
            { name: "SheetBody", children: [{ name: "WheelPicker" }] },
            { name: "DrawerFooter", children: [{ name: "Button" }] },
          ],
        },
      ],
    },
  ],
  variants: [
    { name: "variant", values: "default, week, month" },
    { name: "align", values: "start, center" },
    { name: "dayStyle", values: "filled, outline, ghost" },
    { name: "indicator", values: "dots, avatars, render personalizado" },
    { name: "showMonthArrows", values: "true, false en week" },
  ],
  props: [
    {
      name: "value / onChange",
      type: "Date / (date: Date) => void",
      description:
        "Fecha elegida y cambio en vivo al mover las ruedas o tocar un día.",
    },
    {
      name: "onConfirm",
      type: "(date: Date) => void",
      description:
        "Se llama al pulsar Confirmar en la hoja. Cancelar o cerrar revierte a la fecha de apertura.",
    },
    {
      name: "min / max",
      type: "Date",
      description: "Límites opcionales para navegar y elegir una fecha.",
    },
    {
      name: "locale / weekStartsOn",
      type: "string / 0..6",
      description:
        "Locale para meses y días (por defecto el de la app) y día en que empieza la semana (0 = domingo).",
    },
    {
      name: "variant",
      type: '"default" | "week" | "month"',
      description: "Cabecera sola, semana de 7 casillas o cuadrícula del mes.",
    },
    {
      name: "align",
      type: '"start" | "center"',
      description: "Posición del mes y año respecto a las flechas.",
    },
    {
      name: "dayStyle",
      type: '"filled" | "outline" | "ghost"',
      description: "Estilo de las casillas de días.",
    },
    {
      name: "indicator",
      type: '"dots" | "avatars"',
      description: "Cómo se pintan los elementos de getDayItems.",
    },
    {
      name: "getDayItems",
      type: "(date: Date) => readonly DayItem[]",
      description: "Elementos de cada día: puntos o avatares según indicator.",
    },
    {
      name: "renderDayContent",
      type: "(date: Date) => ReactNode",
      description:
        "Contenido libre bajo el número del día; reemplaza a getDayItems/indicator.",
    },
    {
      name: "showMonthArrows",
      type: "boolean",
      description:
        "Solo en week: muestra las flechas dobles que cambian de mes.",
    },
    {
      name: "labels",
      type: "Partial<MonthPickerLabels>",
      description: "Textos accesibles y de la hoja.",
    },
    {
      name: "className",
      type: "string",
      description: "Clase del contenedor.",
    },
  ],
}
