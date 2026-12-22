import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const financeDateFieldDoc: GalleryComponentMeta = {
  id: "finance-date-field",
  name: "FinanceDateField",
  category: "montos",
  kind: "domain",
  description:
    "Fila que abre la rueda de fecha estilo iOS y confirma con Listo. Con withTime, añade la hora.",
  whenToUse:
    "Elegir una fecha o una fecha y hora en cualquier formulario. Es la única entrada de fecha válida.",
  whenNotToUse:
    "Un input nativo de fecha o un Calendar. La rueda no se monta suelta: va dentro de este campo.",
  importPath: "@/src/modules/finance/shared/components/forms/date-field",
  snippet: `import { FinanceDateField } from "@/src/modules/finance/shared/components/forms/date-field"

<FinanceDateField label="Fecha" value={date} onChange={setDate} />`,
  subcomponents: [],
  anatomy: [{ name: "FinanceDateField" }],
  variants: [
    { name: "withTime", values: "false (fecha), true (fecha y hora)" },
    { name: "states", values: "normal, invalid, disabled, optional" },
  ],
  props: [
    {
      name: "value",
      type: "string",
      description: "YYYY-MM-DD o YYYY-MM-DDTHH:mm cuando lleva hora.",
    },
    {
      name: "onChange",
      type: "(next: string) => void",
      description: "Escribe el valor elegido en la rueda.",
    },
    {
      name: "withTime",
      type: "boolean",
      description: "Añade la rueda de hora al panel.",
    },
    {
      name: "error",
      type: "string",
      description: "Error bajo la fila.",
    },
  ],
}
