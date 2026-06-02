# StoryLens

AI-assisted picture-book review for student-authored books from `https://myf2b.com/cab2s/<id>`.

## Setup

```bash
npm install
npx playwright install chromium
cp .env.template .env.local
npm run dev
```

Open `http://localhost:3000`. Add `ANTHROPIC_API_KEY` to `.env.local` before evaluating books.

## AI Provider

Anthropic via `@anthropic-ai/sdk`. Default model: `claude-sonnet-4-6`.

```bash
ANTHROPIC_API_KEY=sk-ant-...
ANTHROPIC_MODEL=claude-sonnet-4-6  # optional override
```

The API key is read server-side only and never sent to the browser.

## Evaluation

The rubric targets Grades 1–3 picture books across four dimensions:

- **Coherence** — does the story have a clear beginning, middle, and end?
- **Spelling** — is the visible student writing readable for the target grade?
- **Picture-text match** — do the illustrations support the words on the page?
- **Completeness** — does the book feel finished rather than abandoned?

Each dimension is scored 1–4 (not yet → exceeding). Reading level is reported as
teacher-facing context, not a scored dimension.

Creativity and content appropriateness are intentionally excluded — creativity is too
subjective for a 1–4 classroom rubric, and content appropriateness assumes the input
is already-vetted student work.

### With more time

- **Caching** — re-evaluating the same book re-runs Playwright and the AI call. A simple
  cache keyed on the book URL would make repeat views instant.
- **Configurable evaluation focus** — let the teacher choose what to emphasise (e.g.
  spelling only, or story structure only) so the feedback matches their lesson goal.
- **Confidence signals** — flag low-confidence observations, particularly on blank or
  nearly-blank pages where the model is inferring from very little content.

## How Pages Are Captured

The book URL opens an in-browser reader, not a downloadable file. Playwright renders
the reader in headless Chromium, reveals each page in turn, and screenshots it. This
handles the two DOM variants in the wild (older `.one-page.page` / `iframe.one_page_xml`
and newer `.single.page` / `.double.page` spreads) and produces the same view a
teacher sees. Static HTML parsing was tried first but lost the text layer and
mishandled spreads.

The tradeoff: Chromium adds install weight and rendering latency, and serverless
deployment needs Playwright-compatible hosting. For this project the correctness win
is worth it.

## Sample URLs

```text
https://myf2b.com/cab2s/1201474_1739996447267
https://myf2b.com/cab2s/703391_1695317979928
https://myf2b.com/cab2s/995670_1712940394628
https://myf2b.com/cab2s/1020621_1684783832989
https://myf2b.com/cab2s/1054819_1716569432771
https://myf2b.com/cab2s/1371699_1743606151193
https://myf2b.com/cab2s/484424_1671070146548
https://myf2b.com/cab2s/665799_1702426942226
https://myf2b.com/cab2s/1107381_1677766641312
https://myf2b.com/cab2s/825865_1763564090880
```

## Demo

https://github.com/user-attachments/assets/2d182f47-1810-4202-8e88-79fd2d6dfd29
