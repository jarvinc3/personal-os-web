import {
  Questionnaire,
  QuestionnaireChoice,
  QuestionnaireChoiceDescription,
  QuestionnaireChoices,
  QuestionnaireError,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "@/src/shared/components/ai-elements/questionnaire"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const questionnaireDemos: readonly GalleryDemoItem[] = [
  {
    label: "Una pregunta de opciones con su envío",
    code: `
<Questionnaire onSubmit={(event) => event.preventDefault()}>
  <QuestionnaireItem name="cuenta">
    <QuestionnaireTitle>¿De qué cuenta?</QuestionnaireTitle>
    <QuestionnaireChoices>
      <QuestionnaireChoice value="ahorros">
        Ahorros
        <QuestionnaireChoiceDescription>
          La cuenta del banco principal
        </QuestionnaireChoiceDescription>
      </QuestionnaireChoice>
      <QuestionnaireChoice value="corriente">Corriente</QuestionnaireChoice>
    </QuestionnaireChoices>
    <QuestionnaireSubmit />
  </QuestionnaireItem>
</Questionnaire>
`,
    node: (
      <Questionnaire onSubmit={(event) => event.preventDefault()}>
        <QuestionnaireItem name="cuenta">
          <QuestionnaireTitle>¿De qué cuenta?</QuestionnaireTitle>
          <QuestionnaireChoices>
            <QuestionnaireChoice value="ahorros">
              Ahorros
              <QuestionnaireChoiceDescription>
                La cuenta del banco principal
              </QuestionnaireChoiceDescription>
            </QuestionnaireChoice>
            <QuestionnaireChoice value="corriente">
              Corriente
            </QuestionnaireChoice>
          </QuestionnaireChoices>
          <QuestionnaireSubmit />
        </QuestionnaireItem>
      </Questionnaire>
    ),
  },
]

export const questionnaireVariantDemos: GalleryVariantGroupDemos = {
  respuesta: [
    {
      label: "opciones",
      node: (
        <Questionnaire onSubmit={(event) => event.preventDefault()}>
          <QuestionnaireItem name="categoria">
            <QuestionnaireTitle>¿En qué categoría?</QuestionnaireTitle>
            <QuestionnaireChoices>
              <QuestionnaireChoice value="comida">Comida</QuestionnaireChoice>
              <QuestionnaireChoice value="transporte">
                Transporte
              </QuestionnaireChoice>
            </QuestionnaireChoices>
          </QuestionnaireItem>
        </Questionnaire>
      ),
    },
    {
      label: "campo libre",
      node: (
        <Questionnaire onSubmit={(event) => event.preventDefault()}>
          <QuestionnaireItem name="monto">
            <QuestionnaireTitle>¿Cuánto fue?</QuestionnaireTitle>
            <QuestionnaireInput inputMode="decimal" placeholder="5,000" />
          </QuestionnaireItem>
        </Questionnaire>
      ),
    },
    {
      label: "con error",
      node: (
        <Questionnaire onSubmit={(event) => event.preventDefault()}>
          <QuestionnaireItem name="fecha" invalid>
            <QuestionnaireTitle>¿Qué día fue?</QuestionnaireTitle>
            <QuestionnaireInput />
            <QuestionnaireError>Elige una fecha.</QuestionnaireError>
          </QuestionnaireItem>
        </Questionnaire>
      ),
    },
  ],
  shortcuts: [
    {
      label: "letras",
      node: (
        <Questionnaire
          shortcuts="letters"
          items={[{ choices: [{ value: "si" }, { value: "no" }], name: "si" }]}
          onSubmit={(event) => event.preventDefault()}
        >
          <QuestionnaireItem name="si">
            <QuestionnaireTitle>¿Aplico el cambio?</QuestionnaireTitle>
            <QuestionnaireChoices>
              <QuestionnaireChoice value="si">Sí</QuestionnaireChoice>
              <QuestionnaireChoice value="no">No</QuestionnaireChoice>
            </QuestionnaireChoices>
          </QuestionnaireItem>
        </Questionnaire>
      ),
    },
    {
      label: "números",
      node: (
        <Questionnaire
          shortcuts="numbers"
          items={[
            { choices: [{ value: "uno" }, { value: "dos" }], name: "cuenta" },
          ]}
          onSubmit={(event) => event.preventDefault()}
        >
          <QuestionnaireItem name="cuenta">
            <QuestionnaireTitle>¿Cuál cuenta?</QuestionnaireTitle>
            <QuestionnaireChoices>
              <QuestionnaireChoice value="uno">Ahorros</QuestionnaireChoice>
              <QuestionnaireChoice value="dos">Corriente</QuestionnaireChoice>
            </QuestionnaireChoices>
          </QuestionnaireItem>
        </Questionnaire>
      ),
    },
  ],
  multiple: [
    {
      label: "una opción",
      node: (
        <Questionnaire onSubmit={(event) => event.preventDefault()}>
          <QuestionnaireItem name="tipo">
            <QuestionnaireTitle>¿Gasto o ingreso?</QuestionnaireTitle>
            <QuestionnaireChoices>
              <QuestionnaireChoice value="gasto">Gasto</QuestionnaireChoice>
              <QuestionnaireChoice value="ingreso">Ingreso</QuestionnaireChoice>
            </QuestionnaireChoices>
          </QuestionnaireItem>
        </Questionnaire>
      ),
    },
    {
      label: "varias opciones",
      node: (
        <Questionnaire onSubmit={(event) => event.preventDefault()}>
          <QuestionnaireItem name="categorias" multiple>
            <QuestionnaireTitle>¿Qué categorías reviso?</QuestionnaireTitle>
            <QuestionnaireChoices>
              <QuestionnaireChoice value="comida">Comida</QuestionnaireChoice>
              <QuestionnaireChoice value="transporte">
                Transporte
              </QuestionnaireChoice>
            </QuestionnaireChoices>
          </QuestionnaireItem>
        </Questionnaire>
      ),
    },
  ],
}
