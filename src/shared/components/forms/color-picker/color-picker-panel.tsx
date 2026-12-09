"use client"

import { PipetteIcon } from "lucide-react"

import { rememberRecentColor } from "@/src/shared/appearance"
import { Button } from "@/src/shared/components/ui/button"
import { ColorPickerArea } from "./color-picker-area"
import { ColorPickerBar } from "./color-picker-bar"
import { ColorPickerFields } from "./color-picker-fields"
import { ColorPickerSwatches } from "./color-picker-swatches"
import { useEyeDropper } from "./lib/use-eye-dropper"
import type { ColorDraft } from "./lib/use-color-draft"

const HUE_GRADIENT =
  "linear-gradient(to right, #f00, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00)"

type ColorPickerPanelProps = {
  draft: ColorDraft
  recents: readonly string[]
  disabled: boolean
}

/** El panel del selector: color, matiz, opacidad, campos y paleta. */
export function ColorPickerPanel({
  draft,
  recents,
  disabled,
}: ColorPickerPanelProps) {
  const eyeDropper = useEyeDropper()

  function selectColor(hex: string) {
    draft.applyHex(hex)
    rememberRecentColor(hex)
  }

  async function pickFromScreen() {
    const picked = await eyeDropper.pickColor()
    if (picked) {
      selectColor(picked)
    }
  }

  return (
    <div className="flex w-full flex-col gap-3.5">
      <ColorPickerArea
        saturation={draft.hsv.s}
        brightness={draft.hsv.v}
        hueCss={draft.hueCss}
        hex={draft.hex}
        onPositionChange={draft.setSaturationValue}
        onRelease={() => rememberRecentColor(draft.hex)}
      />

      <div className="flex items-center gap-3">
        {eyeDropper.supported ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Tomar color de la pantalla"
            onClick={() => {
              void pickFromScreen()
            }}
          >
            <PipetteIcon aria-hidden />
          </Button>
        ) : null}

        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <ColorPickerBar
            label="Matiz"
            value={draft.hsv.h / 360}
            backgroundImage={HUE_GRADIENT}
            indicatorColor={draft.hueCss}
            onPositionChange={({ horizontal }) =>
              draft.setHue(horizontal * 360)
            }
            onRelease={() => rememberRecentColor(draft.hex)}
          />
        </div>
      </div>

      <ColorPickerFields
        format={draft.format}
        formatted={draft.formatted}
        disabled={disabled}
        onFormatChange={draft.setFormat}
        onCommitText={draft.commitText}
      />

      <ColorPickerSwatches
        recents={recents}
        selectedHex={draft.hex}
        disabled={disabled}
        onSelect={selectColor}
      />
    </div>
  )
}
