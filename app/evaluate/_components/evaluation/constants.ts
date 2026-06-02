import type { EvaluationResult } from "@/lib/evaluation"

export const RUBRIC_SCORE_MAX = 4

export const DIMENSION_LABELS: Record<
  keyof EvaluationResult["rubric"],
  string
> = {
  coherence: "Coherence",
  spelling: "Spelling",
  pictureTextMatch: "Picture-text match",
  completeness: "Completeness",
}
