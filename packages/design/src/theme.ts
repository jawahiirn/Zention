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

export const THEMES = [
  { id: "pine", name: "Pine" }, { id: "burgundy", name: "Burgundy" }, { id: "indigo", name: "Indigo night" }, { id: "tangerine", name: "Tangerine" },
  { id: "bubblegum", name: "Bubblegum" }, { id: "ocean", name: "Ocean" }, { id: "grape", name: "Grape" }, { id: "sunny", name: "Sunny" },
] as const;
export const FONTS = [{ id: "instrument", name: "Instrument" }, { id: "serif", name: "Serif" }, { id: "mono", name: "Mono" }] as const;
export const MODES = [{ id: "light", name: "Light" }, { id: "dark", name: "Dark" }, { id: "device", name: "Device" }] as const;

/** How someone likes the app to look. Kept on this device only. `own` is the colour of a theme of their own. */
export type Look = {
  theme: (typeof THEMES)[number]["id"] | "own";
  mode: (typeof MODES)[number]["id"];
  font: (typeof FONTS)[number]["id"];
  own?: string;
};

const LOOK = "zention:look";
const PLAIN: Look = { theme: "pine", mode: "device", font: "instrument" };
const READING = { instrument: undefined, serif: 'ui-serif, Georgia, "Times New Roman", serif', mono: 'ui-monospace, "Cascadia Code", Menlo, monospace' };

export function loadLook(): Look {
  try { return { ...PLAIN, ...JSON.parse(localStorage.getItem(LOOK) ?? "{}") }; } catch { return PLAIN; }
}

export function applyLook(look: Look, root: HTMLElement = document.documentElement) {
  // Pine is what the app looks like with no theme named.
  if (look.theme === "pine" || look.theme === "own") delete root.dataset.theme; else root.dataset.theme = look.theme;
  if (look.mode === "device") delete root.dataset.mode; else root.dataset.mode = look.mode;
  showTabIcon(look.mode, root.ownerDocument);
  applyTheme({ primary: look.theme === "own" ? look.own : undefined, "reading-font": READING[look.font] }, root);
}

/** The browser tab has a logo for light and one for dark. The device picks one, unless someone chose a mode. */
function showTabIcon(mode: Look["mode"], page: Document) {
  const device = { light: "not (prefers-color-scheme: dark)", dark: "(prefers-color-scheme: dark)" };
  for (const icon of page.querySelectorAll<HTMLLinkElement>("link[data-tab-icon]")) {
    const own = icon.dataset.tabIcon as "light" | "dark";
    icon.media = mode === "device" ? device[own] : mode === own ? "all" : "not all";
  }
}

export function saveLook(look: Look) {
  localStorage.setItem(LOOK, JSON.stringify(look));
  applyLook(look);
}

/** Where the colour picker of "Make your own" starts: pine. */
export const OWN_COLOUR = "#2f6f5e";
