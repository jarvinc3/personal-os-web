import { inputDoc } from "@/src/modules/galleries/ui-gallery/catalog/entries/entradas/input"
import { textareaDoc } from "@/src/modules/galleries/ui-gallery/catalog/entries/entradas/textarea"
import { labelDoc } from "@/src/modules/galleries/ui-gallery/catalog/entries/entradas/label"
import { fieldDoc } from "@/src/modules/galleries/ui-gallery/catalog/entries/entradas/field"
import { checkboxDoc } from "@/src/modules/galleries/ui-gallery/catalog/entries/entradas/checkbox"
import { radioGroupDoc } from "@/src/modules/galleries/ui-gallery/catalog/entries/entradas/radio-group"
import { switchDoc } from "@/src/modules/galleries/ui-gallery/catalog/entries/entradas/switch"
import { inputGroupDoc } from "@/src/modules/galleries/ui-gallery/catalog/entries/entradas/input-group"
import { selectDoc } from "@/src/modules/galleries/ui-gallery/catalog/entries/entradas/select"
import { attachmentDoc } from "@/src/modules/galleries/ui-gallery/catalog/entries/entradas/attachment"
import { questionnaireDoc } from "@/src/modules/galleries/ui-gallery/catalog/entries/entradas/questionnaire"
import { fileUploaderDoc } from "@/src/modules/galleries/ui-gallery/catalog/entries/entradas/file-uploader"
import { avatarCropDoc } from "@/src/modules/galleries/ui-gallery/catalog/entries/entradas/avatar-crop"

import type { GalleryComponentMeta } from "@/src/modules/galleries/ui-gallery/catalog/types"

export const entradasDocs: readonly GalleryComponentMeta[] = [
  inputDoc,
  textareaDoc,
  labelDoc,
  fieldDoc,
  checkboxDoc,
  radioGroupDoc,
  switchDoc,
  inputGroupDoc,
  selectDoc,
  attachmentDoc,
  questionnaireDoc,
  fileUploaderDoc,
  avatarCropDoc,
]
