/**
 * A brand colour made safe for text. In light mode it is pulled toward the
 * text colour until it reads at WCAG AA (4.5:1) on white; in dark mode
 * (--ink-pct: 100%) it is left exactly as it was. Use it for coloured text,
 * not for fills or strokes.
 */
export const ink = (color: string) =>
  `color-mix(in oklab, ${color} var(--ink-pct), var(--fg))`;
