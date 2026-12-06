const METRIC_LABELS: Record<string, string> = {
  transactionRecall: "Recall transaccional",
  precision: "Precisión",
  deterministicCoverage: "Cobertura determinista",
  modelFallbackRate: "Fallback al modelo",
  unknownRate: "Desconocidos",
}

const METRIC_KEYS = Object.keys(METRIC_LABELS)

export function metricLabel(key: string): string {
  return METRIC_LABELS[key] ?? key
}

export function formatRunMetrics(metrics: unknown): string {
  if (!metrics || typeof metrics !== "object") {
    return ""
  }
  const values = metrics as Record<string, unknown>
  return METRIC_KEYS.map(
    (key) =>
      `${metricLabel(key)} ${typeof values[key] === "number" ? `${((values[key] as number) * 100).toFixed(1)}%` : "—"}`
  ).join(" · ")
}
