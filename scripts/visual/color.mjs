/**
 * Purpose: color maths (WCAG contrast) and hex helpers for the palette checks.
 * Responsibilities: expand/parse hex colors, relative luminance, contrast
 *   ratio, grayscale test.
 * Rationale: pure functions, no I/O, so the checks can compose them freely.
 */

export const expand = (h) =>
  h.length === 4 ? "#" + [...h.slice(1)].map((c) => c + c).join("") : h;
export const hexes = (text) =>
  [...text.matchAll(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g)].map((m) => expand(m[0]));
const channel = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const rgb = (hex) => [0, 2, 4].map((i) => parseInt(hex.slice(1 + i, 3 + i), 16) / 255);
export const lum = (hex) => {
  const [r, g, b] = rgb(hex).map(channel);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
export const isGray = (h) => {
  const [r, g, b] = [1, 3, 5].map((i) => h.slice(i, i + 2).toLowerCase());
  return r === g && g === b;
};
