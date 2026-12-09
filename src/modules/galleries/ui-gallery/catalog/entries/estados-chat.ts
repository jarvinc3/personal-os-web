import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

/** Estados del chat del agente: lo que consulta y cómo lo cuenta. */
export const estadosChatDocs: readonly GalleryComponentMeta[] = [
  {
    id: "shimmer",
    name: "Shimmer",
    category: "estados",
    kind: "ui",
    description:
      "Texto con un brillo que recorre las letras mientras algo sigue en curso.",
    whenToUse:
      "El texto de una línea que todavía no terminó: una herramienta corriendo.",
    whenNotToUse:
      "Un bloque que aún no tiene contenido: Skeleton. Un texto que no cambia de estado.",
    importPath: "@/src/shared/components/ai-elements/shimmer",
    snippet: `import { Shimmer } from "@/src/shared/components/ai-elements/shimmer"

<Shimmer>Consultando presupuestos de diciembre…</Shimmer>`,
    subcomponents: [],
    anatomy: [{ name: "Shimmer" }],
    variants: [
      { name: "as", values: "span por defecto; cualquier etiqueta de texto" },
      {
        name: "spread",
        values: "píxeles de brillo por carácter (2 por defecto)",
      },
    ],
    props: [
      {
        name: "children",
        type: "string",
        description: "Texto que brilla; el brillo se mide por su largo.",
      },
      {
        name: "as",
        type: "ElementType",
        description: "Etiqueta que se pinta; `span` por defecto.",
      },
      {
        name: "spread",
        type: "number",
        description: "Píxeles de brillo por carácter.",
      },
    ],
  },
  {
    id: "trace",
    name: "Trace",
    category: "estados",
    kind: "ui",
    description:
      "Una línea por paso del agente, con su estado, y un grupo plegable cuando son varias.",
    whenToUse:
      "Contar qué consultó o aplicó el agente, en orden y sin datos técnicos.",
    whenNotToUse:
      "Errores técnicos o argumentos de una herramienta: esa información no se muestra.",
    importPath: "@/src/shared/components/ai-elements/trace",
    snippet: `import {
  Trace,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/src/shared/components/ai-elements/trace"

<Trace>
  <TraceLine status="running">
    <TraceIcon><WalletIcon /></TraceIcon>
    <TraceTitle>Consultando presupuestos de diciembre…</TraceTitle>
  </TraceLine>
</Trace>`,
    subcomponents: [
      "TraceLine",
      "TraceIcon",
      "TraceTitle",
      "TraceDescription",
      "TraceCollapsible",
      "TraceCollapsibleTrigger",
      "TraceCollapsibleContent",
    ],
    anatomy: [
      {
        name: "Trace",
        children: [
          {
            name: "TraceCollapsible",
            children: [
              { name: "TraceCollapsibleTrigger" },
              { name: "TraceCollapsibleContent" },
            ],
          },
          {
            name: "TraceLine",
            children: [
              { name: "TraceIcon" },
              { name: "TraceTitle" },
              { name: "TraceDescription" },
            ],
          },
        ],
      },
    ],
    variants: [
      { name: "status", values: "pending, running, error" },
      { name: "open", values: "cerrado y abierto en el grupo" },
    ],
    props: [
      {
        name: "status",
        type: '"pending" | "running" | "error"',
        description: "`running` brilla; `error` pinta el texto en rojo.",
      },
      {
        name: "open / onOpenChange",
        type: "boolean / (open: boolean) => void",
        description:
          "Estado del grupo plegable; si no se pasa, se maneja solo.",
      },
    ],
  },
  {
    id: "tool",
    name: "Tool",
    category: "estados",
    kind: "ui",
    description:
      "Grupo plegable con el título de una herramienta del agente y su estado.",
    whenToUse:
      "Agrupar varias consultas de un mismo turno («Consulté 3 cosas») y abrirlas al terminar.",
    whenNotToUse:
      "Una sola línea suelta: TraceLine. Volcar parámetros o resultados crudos.",
    importPath: "@/src/shared/components/ai-elements/tool",
    snippet: `import {
  Tool,
  ToolContent,
  ToolHeader,
} from "@/src/shared/components/ai-elements/tool"

<Tool>
  <ToolHeader title="Consulté 3 cosas" status="done" />
  <ToolContent>
    <p className="text-sm">Presupuestos, cuentas y tarjetas de diciembre.</p>
  </ToolContent>
</Tool>`,
    subcomponents: ["ToolHeader", "ToolStatusBadge", "ToolContent"],
    anatomy: [
      {
        name: "Tool",
        children: [
          { name: "ToolHeader" },
          { name: "ToolStatusBadge" },
          { name: "ToolContent" },
        ],
      },
    ],
    variants: [{ name: "status", values: "pending, running, done, error" }],
    props: [
      {
        name: "title",
        type: "string",
        description: "Texto legible que entrega el back.",
      },
      {
        name: "status",
        type: "ToolStatus",
        description: "Estado del grupo; decide el color de la insignia.",
      },
      {
        name: "icon",
        type: "LucideIcon",
        description: "Icono de la herramienta; una llave por defecto.",
      },
    ],
  },
  {
    id: "chain-of-thought",
    name: "ChainOfThought",
    category: "estados",
    kind: "ui",
    description:
      "El razonamiento del agente, plegado, con sus pasos y las fuentes que consultó.",
    whenToUse:
      "Mostrar cómo llegó el agente a una respuesta cuando conviene poder revisarlo.",
    whenNotToUse:
      "El detalle de una sola herramienta: Trace. Texto que el usuario ya lee como respuesta.",
    importPath: "@/src/shared/components/ai-elements/chain-of-thought",
    snippet: `import {
  ChainOfThought,
  ChainOfThoughtContent,
  ChainOfThoughtHeader,
  ChainOfThoughtStep,
} from "@/src/shared/components/ai-elements/chain-of-thought"

<ChainOfThought>
  <ChainOfThoughtHeader>Cómo lo pensé</ChainOfThoughtHeader>
  <ChainOfThoughtContent>
    <ChainOfThoughtStep label="Revisé los presupuestos de diciembre" />
  </ChainOfThoughtContent>
</ChainOfThought>`,
    subcomponents: [
      "ChainOfThoughtHeader",
      "ChainOfThoughtContent",
      "ChainOfThoughtStep",
      "ChainOfThoughtSearchResults",
      "ChainOfThoughtSearchResult",
    ],
    anatomy: [
      {
        name: "ChainOfThought",
        children: [
          { name: "ChainOfThoughtHeader" },
          {
            name: "ChainOfThoughtContent",
            children: [
              { name: "ChainOfThoughtStep" },
              { name: "ChainOfThoughtSearchResults" },
            ],
          },
        ],
      },
    ],
    variants: [
      { name: "status", values: "complete, active, pending" },
      { name: "open", values: "cerrado por defecto; controlado o libre" },
    ],
    props: [
      {
        name: "open / defaultOpen / onOpenChange",
        type: "boolean / boolean / (open: boolean) => void",
        description: "Estado del pliegue; lo maneja el Collapsible de Base UI.",
      },
      {
        name: "label",
        type: "ReactNode",
        description: "Texto del paso.",
      },
      {
        name: "status",
        type: '"complete" | "active" | "pending"',
        description: "Peso visual del paso.",
      },
    ],
  },
]
