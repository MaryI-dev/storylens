import { z } from "zod/v4"

const RubricScoreSchema = z
  .object({
    score: z.int().min(1).max(4),
    note: z.string().min(1),
  })
  .strict()

export const EvaluationResultSchema = z
  .object({
    title: z.string().min(1),
    readingLevel: z.enum([
      "Kindergarten",
      "Grade 1",
      "Grade 2",
      "Grade 3",
      "Grade 4+",
    ]),
    rubric: z
      .object({
        coherence: RubricScoreSchema,
        spelling: RubricScoreSchema,
        pictureTextMatch: RubricScoreSchema,
        completeness: RubricScoreSchema,
      })
      .strict(),
    teacherSummary: z.string().min(1),
    perPage: z.array(
      z
        .object({
          pageNum: z.int().min(1),
          observation: z.string().min(1),
        })
        .strict()
    ),
  })
  .strict()

export type EvaluationResult = z.infer<typeof EvaluationResultSchema>
