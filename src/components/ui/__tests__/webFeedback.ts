import { theme } from '@/theme';

/** A colour of the theme as jsdom computes it, such as "rgb(245, 245, 245)". */
function rgb(hex: string) {
  const [red, green, blue] = [1, 3, 5].map((start) =>
    Number.parseInt(hex.slice(start, start + 2), 16),
  );
  return `rgb(${red}, ${green}, ${blue})`;
}

/** The background of a control under the pointer, as jsdom computes it. */
export const HOVERED_BACKGROUND = rgb(theme.colors.decorative.hover);

/** The transform of a pressed control, as jsdom computes it. */
export const PRESSED_TRANSFORM = `scale(${theme.sizes.pressedScale})`;
