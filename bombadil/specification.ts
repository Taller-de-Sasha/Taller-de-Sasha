/**
 * Purpose: Bombadil specification for taller.saxa.xyz (landing + blog).
 * Responsibilities: reuse Bombadil's default browser properties (no uncaught
 *   exceptions, no console errors, no 4xx/5xx) and add what this static site
 *   must always satisfy on every HTML page the explorer reaches.
 * Rationale: the site has no JS, so the defaults rarely fire; the real risks
 *   are layout and structure (horizontal overflow at 360px, a second h1,
 *   images without alt), which `just fuzz` checks at two viewport widths.
 */

import { always } from "@antithesishq/bombadil";
import { extract } from "@antithesishq/bombadil/browser";

export * from "@antithesishq/bombadil/browser/defaults";

// feed.xml, llms.txt and the .md copies are reachable too; only HTML pages are checked.
const isHtml = extract((s) => s.document.contentType === "text/html");
const h1Count = extract((s) => s.document.querySelectorAll("h1").length);
const titleLength = extract((s) => s.document.title.trim().length);
const imagesWithoutAlt = extract((s) => s.document.querySelectorAll("img:not([alt])").length);
// Against innerWidth (scrollbar included), not clientWidth: the full-bleed
// `.contact` band uses 100vw, which with a classic scrollbar is wider than
// clientWidth by the scrollbar's width, but `body { overflow-x: clip }` keeps
// anyone from scrolling to it. Real overflow is wider than the viewport itself.
const overflowPx = extract((s) => s.document.documentElement.scrollWidth - s.window.innerWidth);

export const singleH1 = always(() => !isHtml.current || h1Count.current === 1);
export const hasTitle = always(() => !isHtml.current || titleLength.current > 0);
export const imagesHaveAlt = always(() => !isHtml.current || imagesWithoutAlt.current === 0);
export const noHorizontalOverflow = always(() => !isHtml.current || overflowPx.current <= 0);
