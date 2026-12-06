import { simulatedTap } from "@/src/modules/galleries/ui-gallery/simulated-tap"
import { ErrorState } from "@/src/shared/components/feedback/error-state"

import type {
  GalleryDemoItem,
  GalleryVariantGroupDemos,
} from "@/src/modules/galleries/ui-gallery/catalog/types"

export const errorStateDemos: readonly GalleryDemoItem[] = [
  {
    label: "Con Reintentar y reintentando",
    code: `
<div className="flex w-full flex-col gap-3">
  <div className="rounded-2xl border border-border">
    <ErrorState
      message="El servidor no respondió."
      onRetry={() => simulatedTap("Reintentar")}
    />
  </div>
  <div className="rounded-2xl border border-border">
    <ErrorState
      message="El servidor no respondió."
      onRetry={() => simulatedTap("Reintentar")}
      isRetrying
    />
  </div>
</div>
`,
    node: (
      <div className="flex w-full flex-col gap-3">
        <div className="rounded-2xl border border-border">
          <ErrorState
            message="El servidor no respondió."
            onRetry={() => simulatedTap("Reintentar")}
          />
        </div>
        <div className="rounded-2xl border border-border">
          <ErrorState
            message="El servidor no respondió."
            onRetry={() => simulatedTap("Reintentar")}
            isRetrying
          />
        </div>
      </div>
    ),
  },
]

export const errorStateVariantDemos: GalleryVariantGroupDemos = {
  states: [
    {
      label: "error",
      node: (
        <div className="w-full max-w-sm rounded-2xl border border-border">
          <ErrorState
            message="El servidor no respondió."
            onRetry={() => simulatedTap("Reintentar")}
          />
        </div>
      ),
    },
    {
      label: "reintentando",
      node: (
        <div className="w-full max-w-sm rounded-2xl border border-border">
          <ErrorState
            message="El servidor no respondió."
            onRetry={() => simulatedTap("Reintentar")}
            isRetrying
          />
        </div>
      ),
    },
  ],
}
