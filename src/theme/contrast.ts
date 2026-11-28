const HEX_COLOUR = /^#[0-9a-f]{6}$/i;

/**
 * The WCAG 2 contrast ratio of two `#rrggbb` colours, from 1:1 (the same colour) to 21:1 (black on
 * white). Text needs at least 4.5:1 (WCAG 1.4.3), and icons and state indicators 3:1 (1.4.11).
 */
export function contrastRatio(foreground: string, background: string): number {
  const first = relativeLuminance(foreground);
  const second = relativeLuminance(background);

  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

/** The relative luminance as WCAG 2 defines it: 0 for black, 1 for white. */
function relativeLuminance(colour: string): number {
  if (!HEX_COLOUR.test(colour)) throw new Error(`Expected a #rrggbb colour, got ${colour}`);

  const channel = (start: number) =>
    linearize(Number.parseInt(colour.slice(start, start + 2), 16) / 255);

  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

/** Undoes the sRGB gamma of one channel between 0 and 1. */
function linearize(channel: number): number {
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}
