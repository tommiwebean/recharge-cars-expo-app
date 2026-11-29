import type { TextStyle } from 'react-native';

/**
 * Colours, grouped by what they must reach against the background; a test checks every colour in
 * `text` and `indicator`, so a new colour goes into the group of its use. The values come from the
 * design in the brief's `docs/`: its icons give their colours, and the rest is measured from its
 * images.
 */
const colors = {
  background: '#ffffff',
  /** Text: at least 4.5:1 against the background (WCAG 1.4.3). */
  text: {
    /** Headings and car names. */
    primary: '#141414',
    /** The body type and the model type. */
    secondary: '#707070',
    /**
     * Links, in the blue of the design's `chevron-small.svg`. The design's images show the same
     * blue through another colour profile.
     */
    link: '#1c6bba',
  },
  /** Icons and indicators of state and focus: at least 3:1 against the background (WCAG 1.4.11). */
  indicator: {
    /** The previous and next buttons, in the colour of the design's `chevron-circled.svg`. */
    control: '#333333',
    /**
     * A previous or next button at an end of the row. WCAG 1.4.11 asks nothing of a disabled
     * control, but the button stays in sight, lighter than an enabled one (3.4:1).
     */
    controlDisabled: '#8c8c8c',
    /** The pagination dot of the cars in view. */
    dotActive: '#141414',
    /**
     * The other pagination dots. The design's `#ebebeb` has 1.2:1 against the background, and a
     * dot is a control that needs 3:1 to be seen (WCAG 1.4.11), so these are darker (3.4:1).
     */
    dotInactive: '#8c8c8c',
    /** The keyboard focus ring (WCAG 2.4.7). */
    focusRing: '#1c6bba',
  },
  /** Surfaces that carry no information, so no contrast minimum applies. */
  decorative: {
    /** Shapes that stand in for content: the loading skeleton and a missing car image. */
    placeholder: '#ebebeb',
    /**
     * The background of a control under the pointer. Every text and indicator colour keeps its
     * contrast on it, which a test checks.
     */
    hover: '#f5f5f5',
  },
} as const;

/** Spacing in points, on a 4-point grid. */
const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

/**
 * Text styles in points, sized after the design's images. The app uses the platform's system font,
 * because the design's Volvo Novum is not available to it. iOS and Android scale the text with the
 * user's text size, and browsers with the zoom (WCAG 1.4.4).
 */
const typography = {
  /** Page headings, which the design does not show. */
  heading: { fontSize: 28, lineHeight: 36, fontWeight: '700' },
  /** The car name in a card. */
  title: { fontSize: 18, lineHeight: 24, fontWeight: '700' },
  /** Running text. */
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
  /** The body type above a car name, in capitals. */
  eyebrow: { fontSize: 12, lineHeight: 16, fontWeight: '700', letterSpacing: 0.5 },
  /** Links in capitals, such as LEARN and SHOP. */
  link: { fontSize: 14, lineHeight: 20, fontWeight: '700', letterSpacing: 1 },
} as const satisfies Record<string, TextStyle>;

/**
 * Window widths in points where the layout changes: `md` for tablets, and `lg` for desktops, where
 * four cards share the width and the previous and next buttons replace the pagination dots.
 */
const breakpoints = {
  md: 768,
  lg: 1024,
} as const;

const sizes = {
  /** The smallest touch target of a control: 44 × 44 points, Apple's minimum (WCAG 2.5.5). */
  touchTarget: 44,
  /**
   * The smallest target of a pagination dot: 24 × 24 points (WCAG 2.5.8). The design places its
   * dots 16 points apart; with a target each, they are 24 points apart.
   */
  dotTarget: 24,
  /** A pagination dot, as in the design. */
  dotInactive: 8,
  /**
   * The pagination dot of the cars in view. The design gives every dot one size; this one is
   * larger, so that its state does not rest on colour alone (WCAG 1.4.1).
   */
  dotActive: 12,
  /**
   * How much a control shrinks while pressed, instead of dimming, so that its text and indicators
   * keep their contrast.
   */
  pressedScale: 0.96,
  /** The keyboard focus ring: 2 points wide and 2 points clear of the element (WCAG 2.4.7). */
  focusRing: { width: 2, offset: 2 },
  /** The widest column of running text: about 80 characters of body text (WCAG 1.4.8). */
  readableWidth: 640,
  /** The width of a car card in the design's phone layout. */
  cardWidth: 290,
} as const;

/**
 * Animation durations in milliseconds. An animation is skipped when the user prefers reduced motion
 * (WCAG 2.3.3).
 */
const motion = {
  /** Feedback on press and hover. */
  feedback: 100,
  /** A new filter result fading in. */
  fadeIn: 200,
  /** One beat of the loading skeleton. */
  pulse: 800,
} as const;

/** The design tokens: the one source of colours, spacing, type, breakpoints, sizes and motion. */
export const theme = { colors, spacing, typography, breakpoints, sizes, motion } as const;
