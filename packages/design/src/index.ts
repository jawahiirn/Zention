import { createElement, type ComponentProps } from "react";

export type Theme = Partial<{ primary: string; tint: string; radius: string; density: string; font: string; "reading-font": string }>;

/** Applies a theme to the whole app. Anything left out goes back to the default. */
export function applyTheme(theme: Theme, root: HTMLElement = document.documentElement) {
  for (const key of ["primary", "tint", "radius", "density", "font", "reading-font"] as const) {
    const value = theme[key];
    if (value) root.style.setProperty(`--zen-${key}`, value);
    else root.style.removeProperty(`--zen-${key}`);
  }
}

export const Button = ({ kind, className = "", ...props }: ComponentProps<"button"> & { kind?: "primary" | "quiet" }) =>
  createElement("button", { type: "button", "data-kind": kind, className: `zen-button ${className}`, ...props });
