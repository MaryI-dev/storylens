import { chromium, type Browser, type Page } from "playwright"

import {
  BOOK_PAGE_SELECTOR,
  BOOK_READY_SELECTOR,
  PAGE_LOAD_TIMEOUT_MS,
  PAGE_RENDER_TIMEOUT_MS,
  PAGE_SETTLE_DELAY_MS,
  SCREENSHOT_TARGET_SELECTOR,
  TEXT_IFRAME_SELECTOR,
  VIEWPORT,
} from "./reader-config"
import type { Book, PreparedReaderPage, RenderedPage } from "@/lib/book"
import { normalizeText } from "@/lib/utils"

export class BookFetchError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "BookFetchError"
  }
}

export async function fetchBook(url: string): Promise<Book> {
  const bookUrl = parseBookUrl(url)
  const browser = await chromium.launch({ headless: true })

  try {
    const page = await browser.newPage({ viewport: VIEWPORT })

    await page.goto(bookUrl.toString(), {
      waitUntil: "networkidle",
      timeout: PAGE_LOAD_TIMEOUT_MS,
    })
    await page.waitForSelector(BOOK_READY_SELECTOR, {
      state: "attached",
      timeout: PAGE_RENDER_TIMEOUT_MS,
    })

    const renderedPages = await renderBookPages(page)

    if (renderedPages.length === 0) {
      throw new BookFetchError("This doesn't look like a book URL.")
    }

    return {
      title: await extractTitle(page),
      sourceUrl: bookUrl.toString(),
      pages: renderedPages.map((renderedPage, index) => ({
        pageNum: index + 1,
        renderedImage: renderedPage.screenshot,
        text: renderedPage.text,
      })),
    }
  } finally {
    await closeBrowser(browser)
  }
}

function parseBookUrl(url: string) {
  let parsedUrl: URL

  try {
    parsedUrl = new URL(url)
  } catch {
    throw new BookFetchError("Enter a valid myf2b.com/cab2s book URL.")
  }

  if (
    parsedUrl.protocol !== "https:" ||
    parsedUrl.hostname !== "myf2b.com" ||
    !parsedUrl.pathname.startsWith("/cab2s/")
  ) {
    throw new BookFetchError("Enter a valid myf2b.com/cab2s book URL.")
  }

  return parsedUrl
}

async function renderBookPages(page: Page) {
  const pageCount = await getReaderPageCount(page)
  const renderedPages: RenderedPage[] = []

  for (let index = 0; index < pageCount; index += 1) {
    const preparedPage = await prepareReaderPage(page, index)

    if (!preparedPage) {
      continue
    }

    const screenshot = await screenshotPreparedPage(page)

    renderedPages.push({
      screenshot: `data:image/png;base64,${screenshot.toString("base64")}`,
      text: preparedPage.text,
    })
  }

  return renderedPages
}

async function getReaderPageCount(page: Page) {
  return page.evaluate(
    ({ selector }) => document.querySelectorAll<HTMLElement>(selector).length,
    { selector: BOOK_PAGE_SELECTOR }
  )
}

async function prepareReaderPage(page: Page, pageIndex: number) {
  // This code runs in the *book reader's* browser context (via `page.evaluate`).
  //
  // Key idea: we don't attempt to recreate the reader in React. Instead we
  // temporarily reshape the existing DOM so Playwright can take a clean
  // screenshot of one page at a time and (optionally) extract the text.
  //
  // Constraints:
  // - Rendering all pages at once is expensive and can produce flaky captures.
  // - Some text lives inside iframes; depending on the reader, it may be
  //   available as `srcdoc` or only via `contentDocument`.
  return page.evaluate(
    ({
      selector,
      pageIndex,
      screenshotTargetSelector,
      textIframeSelector,
    }) => {
      const getReaderPages = () => {
        return Array.from(document.querySelectorAll<HTMLElement>(selector))
      }

      const resetReaderPages = (pages: HTMLElement[]) => {
        // Reset is defensive: each iteration should start from a consistent DOM
        // state (only one page visible, only one screenshot target marked).
        pages.forEach((bookPage) => {
          bookPage.style.display = "none"
          delete bookPage.dataset.storylensActivePage
          delete bookPage.dataset.storylensScreenshotTarget
          bookPage
            .querySelectorAll<HTMLElement>(screenshotTargetSelector)
            .forEach((element) => {
              delete element.dataset.storylensScreenshotTarget
            })
        })
      }

      const revealReaderPage = (page: HTMLElement) => {
        // Reader layouts differ by page type:
        // - "double" pages are built with a flex layout
        // - other pages render fine as block
        //
        // We also force visibility/opacity because the reader may animate or
        // lazy-render content; this makes screenshots less timing-sensitive.
        page.style.display = page.classList.contains("double")
          ? "flex"
          : "block"
        page.style.visibility = "visible"
        page.style.opacity = "1"
        page.dataset.storylensActivePage = "true"
        page.querySelectorAll<HTMLIFrameElement>("iframe").forEach((iframe) => {
          iframe.style.display = "block"
          iframe.style.visibility = "visible"
          iframe.style.opacity = "1"
        })
        page.scrollIntoView({ block: "center", inline: "center" })
      }

      const markScreenshotTarget = (page: HTMLElement) => {
        // For some "single" pages the reader wraps the actual content image in
        // additional layout chrome. Targeting the inner <img> produces tighter,
        // more consistent crops (while still supporting "one-page" / double pages).
        const target =
          page.classList.contains("single") &&
          !page.classList.contains("one-page")
            ? (page.querySelector<HTMLElement>("img") ?? page)
            : page

        target.dataset.storylensScreenshotTarget = "true"
      }

      const extractReaderPageText = (page: HTMLElement) => {
        // Text is secondary: we mainly use the screenshot for evaluation, but
        // include extracted text as fallback context / OCR hint.
        //
        // Some readers inline the text iframe as `srcdoc` (easy to parse without
        // cross-origin issues). If `srcdoc` is absent, we fall back to reading
        // `contentDocument`, which can be null if the iframe hasn't finished
        // loading or is cross-origin.
        const text = Array.from(
          page.querySelectorAll<HTMLIFrameElement>(textIframeSelector)
        )
          .map((iframe) => {
            const srcdoc = iframe.getAttribute("srcdoc")

            if (srcdoc) {
              const document = new DOMParser().parseFromString(
                srcdoc,
                "text/html"
              )

              return document.querySelector(".ql-editor")?.textContent ?? ""
            }

            return iframe.contentDocument?.body?.textContent ?? ""
          })
          .join(" ")
          .replace(/\s+/g, " ")
          .trim()

        return text || null
      }

      const pages = getReaderPages()
      const selectedPage = pages[pageIndex]

      if (!selectedPage) {
        return null
      }

      resetReaderPages(pages)
      revealReaderPage(selectedPage)
      markScreenshotTarget(selectedPage)

      return {
        text: extractReaderPageText(selectedPage),
      } satisfies PreparedReaderPage
    },
    {
      selector: BOOK_PAGE_SELECTOR,
      pageIndex,
      screenshotTargetSelector: SCREENSHOT_TARGET_SELECTOR,
      textIframeSelector: TEXT_IFRAME_SELECTOR,
    }
  )
}

async function screenshotPreparedPage(page: Page) {
  await page.waitForTimeout(PAGE_SETTLE_DELAY_MS)

  return page.locator(SCREENSHOT_TARGET_SELECTOR).screenshot({
    animations: "disabled",
    type: "png",
  })
}

async function extractTitle(page: Page) {
  const title = await page.title()

  return normalizeText(title) || "Student picture book"
}

async function closeBrowser(browser: Browser) {
  try {
    await browser.close()
  } catch {
    // Browser cleanup should never mask the actual fetch/render error.
  }
}
