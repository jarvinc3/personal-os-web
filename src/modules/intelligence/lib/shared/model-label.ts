/**
 * Lo que se pinta cuando el back no registró qué modelo procesó el correo o la
 * acción. Nunca se inventa un modelo.
 */
export const MODEL_NOT_RECORDED_LABEL = "Modelo no registrado"

type ModelLabelInput = {
  provider: string | null
  model: string | null
}

/**
 * Modelo que procesó el dato. El proveedor acompaña solo cuando el back lo
 * registró, porque distingue dos modelos que se llaman igual.
 */
export function modelLabel({ provider, model }: ModelLabelInput): string {
  const recordedModel = model?.trim()
  if (!recordedModel) {
    return MODEL_NOT_RECORDED_LABEL
  }

  const recordedProvider = provider?.trim()
  return recordedProvider
    ? `${recordedModel} · ${recordedProvider}`
    : recordedModel
}
