import { theme } from '.';

/** A window's width class: phones, tablets (`md`) and desktops (`lg`). */
type Breakpoint = 'sm' | 'md' | 'lg';

export function breakpointFor(width: number): Breakpoint {
  if (width >= theme.breakpoints.lg) return 'lg';
  if (width >= theme.breakpoints.md) return 'md';
  return 'sm';
}
