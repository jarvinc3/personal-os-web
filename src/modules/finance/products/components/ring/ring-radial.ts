import type { RadialCategory } from "@/src/shared/components/charts/shared/types"

import type { RingStackSlice } from "@/src/modules/finance/shared/lib/instruments/wallet/ring-stack"

/** Assets are solid; debt is the pale part of the same institution color. */
export function ringRadialCategories(
  slices: readonly RingStackSlice[]
): RadialCategory[] {
  return slices.map((slice) => ({
    key: slice.key,
    label: slice.name,
    segments: [
      {
        label: "Activos",
        value: slice.assetsValue,
        color: slice.color,
      },
      ...(slice.debtValue > 0
        ? [
            {
              label: "Deuda",
              value: slice.debtValue,
              color: slice.color,
              opacity: 0.3,
            },
          ]
        : []),
    ],
  }))
}

export function ringRadialMax(slices: readonly RingStackSlice[]): number {
  return Math.max(1, ...slices.map((slice) => slice.value))
}
