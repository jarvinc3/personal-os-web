import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const questionnaireDoc: GalleryComponentMeta = {
  id: "questionnaire",
  name: "Questionnaire",
  category: "entradas",
  kind: "ui",
  description:
    "Pregunta del agente con opciones, campo libre y avance entre preguntas.",
  whenToUse: "Cuando falta un dato y el usuario puede responderlo de un toque.",
  whenNotToUse:
    "Un formulario de alta: cada módulo tiene el suyo. Confirmar una acción: AlertDialog.",
  importPath: "@/src/shared/components/ai-elements/questionnaire",
  snippet: `import {
  Questionnaire,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireItem,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "@/src/shared/components/ai-elements/questionnaire"

<Questionnaire onSubmit={(event) => event.preventDefault()}>
  <QuestionnaireItem name="cuenta">
    <QuestionnaireTitle>¿De qué cuenta?</QuestionnaireTitle>
    <QuestionnaireChoices>
      <QuestionnaireChoice value="ahorros">Ahorros</QuestionnaireChoice>
      <QuestionnaireChoice value="corriente">Corriente</QuestionnaireChoice>
    </QuestionnaireChoices>
    <QuestionnaireSubmit />
  </QuestionnaireItem>
</Questionnaire>`,
  subcomponents: [
    "QuestionnaireItem",
    "QuestionnaireTitle",
    "QuestionnaireDescription",
    "QuestionnaireChoices",
    "QuestionnaireChoice",
    "QuestionnaireChoiceDescription",
    "QuestionnaireInput",
    "QuestionnaireError",
    "QuestionnaireActions",
    "QuestionnaireProgress",
    "QuestionnairePrevious",
    "QuestionnaireSkip",
    "QuestionnaireNext",
    "QuestionnaireSubmit",
  ],
  anatomy: [
    {
      name: "Questionnaire",
      children: [
        {
          name: "QuestionnaireItem",
          children: [
            { name: "QuestionnaireTitle / QuestionnaireDescription" },
            {
              name: "QuestionnaireChoices",
              children: [{ name: "QuestionnaireChoice" }],
            },
            { name: "QuestionnaireInput" },
            { name: "QuestionnaireError" },
          ],
        },
        { name: "QuestionnaireActions" },
      ],
    },
  ],
  variants: [
    { name: "respuesta", values: "opciones, campo libre, con error" },
    { name: "shortcuts", values: "letters, numbers" },
    { name: "multiple", values: "una opción o varias" },
  ],
  props: [
    {
      name: "item / defaultItem",
      type: "string",
      description: "Pregunta activa dentro de una lista de pasos.",
    },
    {
      name: "items",
      type: "readonly QuestionnaireItemDefinition[]",
      description: "Definición de las preguntas para el avance automático.",
    },
    {
      name: "onSubmit",
      type: "(event: FormEvent<HTMLFormElement>) => void",
      description: "Se dispara al enviar la respuesta.",
    },
  ],
}
