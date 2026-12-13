import {
  inputDemos,
  inputVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/entradas/input"
import {
  textareaDemos,
  textareaVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/entradas/textarea"
import {
  labelDemos,
  labelVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/entradas/label"
import {
  fieldDemos,
  fieldVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/entradas/field"
import {
  checkboxDemos,
  checkboxVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/entradas/checkbox"
import {
  radioGroupDemos,
  radioGroupVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/entradas/radio-group"
import {
  switchDemos,
  switchVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/entradas/switch"
import {
  inputGroupDemos,
  inputGroupVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/entradas/input-group"
import {
  selectDemos,
  selectVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/entradas/select"
import {
  attachmentDemos,
  attachmentVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/entradas/attachment"
import {
  questionnaireDemos,
  questionnaireVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/entradas/questionnaire"
import { fileUploaderDemos } from "@/src/modules/galleries/ui-gallery/catalog/demos/entradas/file-uploader"
import { fileUploaderVariantDemos } from "@/src/modules/galleries/ui-gallery/catalog/demos/entradas/file-uploader.variants"
import {
  avatarCropDemos,
  avatarCropVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/entradas/avatar-crop"

import type {
  GalleryDemoMap,
  GalleryVariantDemoMap,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const entradasDemoMap: GalleryDemoMap = {
  input: inputDemos,
  textarea: textareaDemos,
  label: labelDemos,
  field: fieldDemos,
  checkbox: checkboxDemos,
  "radio-group": radioGroupDemos,
  switch: switchDemos,
  "input-group": inputGroupDemos,
  select: selectDemos,
  attachment: attachmentDemos,
  questionnaire: questionnaireDemos,
  "file-uploader": fileUploaderDemos,
  "avatar-crop": avatarCropDemos,
}

export const entradasVariantDemoMap: GalleryVariantDemoMap = {
  input: inputVariantDemos,
  textarea: textareaVariantDemos,
  label: labelVariantDemos,
  field: fieldVariantDemos,
  checkbox: checkboxVariantDemos,
  "radio-group": radioGroupVariantDemos,
  switch: switchVariantDemos,
  "input-group": inputGroupVariantDemos,
  select: selectVariantDemos,
  attachment: attachmentVariantDemos,
  questionnaire: questionnaireVariantDemos,
  "file-uploader": fileUploaderVariantDemos,
  "avatar-crop": avatarCropVariantDemos,
}
