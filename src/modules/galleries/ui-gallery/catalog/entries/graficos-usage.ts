import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

/** El cupo diario de IA se cuenta como parte usada, nunca en dinero. */
export const graficosUsageDocs: readonly GalleryComponentMeta[] = [
  {
    id: "context",
    name: "Context",
    category: "graficos",
    kind: "ui",
    description:
      "Medidor de un cupo como porcentaje: anillo en el disparador y barra en el detalle.",
    whenToUse:
      "Mostrar cuánto queda de un cupo sin enseñar montos, tokens ni cantidades.",
    whenNotToUse:
      "El avance de una tarea: eso es ProgressRing. Cualquier cifra en dinero.",
    importPath: "@/src/shared/components/ai-elements/context",
    snippet: `import {
  Context,
  ContextContent,
  ContextTrigger,
} from "@/src/shared/components/ai-elements/context"

<Context used={74} max={100} label="Uso diario de IA">
  <ContextTrigger />
  <ContextContent />
</Context>`,
    subcomponents: [
      "ContextTrigger",
      "ContextIcon",
      "ContextContent",
      "ContextContentHeader",
    ],
    anatomy: [
      {
        name: "Context",
        children: [
          {
            name: "ContextTrigger",
            children: [{ name: "ContextIcon" }],
          },
          {
            name: "ContextContent",
            children: [{ name: "ContextContentHeader" }],
          },
        ],
      },
    ],
    variants: [
      { name: "estado", values: "normal y cerca del tope (90 %)" },
      { name: "status", values: "normal, warning, exhausted" },
    ],
    props: [
      {
        name: "used",
        type: "number",
        description: "Parte usada del cupo, en la unidad que use el back.",
      },
      {
        name: "max",
        type: "number",
        description: "Cupo total; en cero el medidor queda vacío.",
      },
      {
        name: "label",
        type: "string",
        description: "Nombre del cupo, para la pantalla y el lector.",
      },
      {
        name: "status",
        type: '"normal" | "warning" | "exhausted"',
        description:
          "Estado que entrega el back; sin él se deduce de la parte usada.",
      },
    ],
  },
]
