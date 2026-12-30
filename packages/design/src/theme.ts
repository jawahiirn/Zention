const KEYS = ["primary", "tint", "radius", "density", "font", "reading-font", "display-font"] as const;
export type Theme = Partial<Record<(typeof KEYS)[number], string>>;

/** Applies a theme to the whole app. Anything left out goes back to the default. */
export function applyTheme(theme: Theme, root: HTMLElement = document.documentElement) {
  for (const key of KEYS) {
    const value = theme[key];
    if (value) root.style.setProperty(`--zen-${key}`, value);
    else root.style.removeProperty(`--zen-${key}`);
  }
}
