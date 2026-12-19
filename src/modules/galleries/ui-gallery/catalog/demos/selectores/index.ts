import {
  choiceGridDemos,
  choiceGridVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/selectores/choice-grid"
import {
  colorPickerSwatchDemos,
  colorPickerSwatchVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/selectores/color-picker-swatch"
import {
  financeMonthPickerDemos,
  financeMonthPickerVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/selectores/finance-month-picker"
import { monthPickerDemos } from "@/src/modules/galleries/ui-gallery/catalog/demos/selectores/month-picker"
import { monthPickerVariantDemos } from "@/src/modules/galleries/ui-gallery/catalog/demos/selectores/month-picker.variants"
import {
  wheelFieldDemos,
  wheelFieldVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/selectores/wheel-field"
import {
  timePairWheelsDemos,
  timePairWheelsVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/selectores/time-pair-wheels"
import {
  dayListFieldDemos,
  dayListFieldVariantDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/demos/selectores/day-list-field"

import type {
  GalleryDemoMap,
  GalleryVariantDemoMap,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const selectoresDemoMap: GalleryDemoMap = {
  "choice-grid": choiceGridDemos,
  "color-picker-swatch": colorPickerSwatchDemos,
  "finance-month-picker": financeMonthPickerDemos,
  "month-picker": monthPickerDemos,
  "wheel-field": wheelFieldDemos,
  "time-pair-wheels": timePairWheelsDemos,
  "day-list-field": dayListFieldDemos,
}

export const selectoresVariantDemoMap: GalleryVariantDemoMap = {
  "choice-grid": choiceGridVariantDemos,
  "color-picker-swatch": colorPickerSwatchVariantDemos,
  "finance-month-picker": financeMonthPickerVariantDemos,
  "month-picker": monthPickerVariantDemos,
  "wheel-field": wheelFieldVariantDemos,
  "time-pair-wheels": timePairWheelsVariantDemos,
  "day-list-field": dayListFieldVariantDemos,
}
