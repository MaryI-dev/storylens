import { EvaluationResult } from "./validation"

export type EvaluationOutcome =
  | { status: "success"; evaluation: EvaluationResult }
  | { status: "error"; message: string }
