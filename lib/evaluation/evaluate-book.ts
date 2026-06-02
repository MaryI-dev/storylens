import "server-only"

import Anthropic from "@anthropic-ai/sdk"
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod"
import type { ContentBlockParam } from "@anthropic-ai/sdk/resources/messages"

import type { Book } from "@/lib/book"
import { EvaluationResult, EvaluationResultSchema } from "./validation"
import { EvaluationOutcome } from "./types"

const EVALUATION_MODEL = process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-6"

export class BookEvaluationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "BookEvaluationError"
  }
}

export const SYSTEM_PROMPT = `
You are an encouraging literacy coach evaluating a student-authored picture book
(Grades 1-3). You will receive the book's pages as images in reading order.

Evaluate the book on these dimensions:
- Coherence: whether the story has a clear beginning, middle, and end.
- Spelling: whether the visible student writing is readable for the target grade.
- Picture-text match: whether illustrations support the words on the page.
- Completeness: whether the book feels finished rather than abandoned.

Scoring guide: 1 = not yet, 2 = developing, 3 = meeting, 4 = exceeding.
Tone: warm, specific, growth-oriented. Do not mention AI or evaluation frameworks.

Output contract:
- Respond with valid JSON only.
- Do not include a preamble or markdown fences.
- Include these top-level keys: title, readingLevel, rubric, teacherSummary, perPage.
- readingLevel must be one of: Kindergarten, Grade 1, Grade 2, Grade 3, Grade 4+.
- rubric must include coherence, spelling, pictureTextMatch, and completeness.
- Each rubric entry must include score and note.
- teacherSummary must be 2-3 encouraging sentences a teacher could share.
- perPage must include one brief observation and evaluation for each supplied page, in page order.
`.trim()

export async function evaluateBook(book: Book): Promise<EvaluationOutcome> {
  try {
    if (!process.env.ANTHROPIC_API_KEY) {
      throw new BookEvaluationError("ANTHROPIC_API_KEY is not configured.")
    }

    const client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    })

    const message = await client.messages.parse({
      model: EVALUATION_MODEL,
      max_tokens: 1800,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: buildEvaluationContent(book),
        },
      ],
      output_config: {
        format: zodOutputFormat(EvaluationResultSchema),
      },
    })

    if (!message.parsed_output) {
      throw new BookEvaluationError("Anthropic returned an empty evaluation.")
    }

    return {
      status: "success",
      evaluation: normalizeEvaluation(message.parsed_output, book),
    }
  } catch (error) {
    return {
      status: "error",
      message:
        error instanceof BookEvaluationError
          ? error.message
          : "Unexpected provider error. Check the server logs and try again.",
    }
  }
}

function buildEvaluationContent(book: Book): ContentBlockParam[] {
  return [
    {
      type: "text",
      text: [
        `Reader page title: ${book.title}`,
        `Source URL: ${book.sourceUrl}`,
        `Page count: ${book.pages.length}`,
        "Use the rendered page images as the source of truth.",
        "Extracted page text is included only as backup OCR/context.",
        "Return exactly one perPage item for each supplied page.",
      ].join("\n"),
    },
    ...book.pages.flatMap((page): ContentBlockParam[] => {
      const image = parsePngDataUrl(page.renderedImage)

      return [
        {
          type: "text",
          text: `Page ${page.pageNum}. Extracted text: ${page.text ?? "(none)"}`,
        },
        {
          type: "image",
          source: {
            type: "base64",
            media_type: "image/png",
            data: image,
          },
        },
      ]
    }),
  ]
}

function parsePngDataUrl(dataUrl: string) {
  const prefix = "data:image/png;base64,"

  if (!dataUrl.startsWith(prefix)) {
    throw new BookEvaluationError("Rendered book page is not a PNG data URL.")
  }

  return dataUrl.slice(prefix.length)
}

function normalizeEvaluation(
  evaluation: EvaluationResult,
  book: Book
): EvaluationResult {
  return {
    ...evaluation,
    title: evaluation.title.trim() || book.title,
    perPage: evaluation.perPage,
  }
}
