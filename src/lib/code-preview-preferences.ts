import {
  dracula,
  nightOwl,
  oneDark,
  vscDarkPlus,
} from "react-syntax-highlighter/dist/esm/styles/prism";
import type { CSSProperties } from "react";

export const CODE_THEME_STORAGE_KEY = "nativeforge-code-theme";
export const CODE_FONT_STORAGE_KEY = "nativeforge-code-font";

export const CODE_THEMES = [
  {
    id: "vscDarkPlus",
    label: "VS Code Dark+",
    style: vscDarkPlus,
    surface: "#1e1e1e",
    titleBar: "#252526",
    selectionBg: "color-mix(in srgb, #3b82f6 42%, #1e1e1e)",
    selectionFg: "#ffffff",
  },
  {
    id: "oneDark",
    label: "One Dark",
    style: oneDark,
    surface: "#282c34",
    titleBar: "#21252b",
    selectionBg: "color-mix(in srgb, #61afef 40%, #282c34)",
    selectionFg: "#ffffff",
  },
  {
    id: "nightOwl",
    label: "Omni",
    style: nightOwl,
    surface: "#011627",
    titleBar: "#01111d",
    selectionBg: "color-mix(in srgb, #82aaff 38%, #011627)",
    selectionFg: "#ffffff",
  },
  {
    id: "dracula",
    label: "Dracula",
    style: dracula,
    surface: "#282a36",
    titleBar: "#1e1f29",
    selectionBg: "color-mix(in srgb, #bd93f9 40%, #282a36)",
    selectionFg: "#f8f8f2",
  },
] as const;

export type CodeThemeId = (typeof CODE_THEMES)[number]["id"];

export const CODE_FONTS = [
  {
    id: "system",
    label: "System (SF Mono)",
    family:
      'ui-monospace, "SF Mono", SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  },
  {
    id: "geist",
    label: "Geist Mono",
    family: 'var(--font-geist-mono), ui-monospace, monospace',
  },
  {
    id: "jetbrains",
    label: "JetBrains Mono",
    family: 'var(--font-jetbrains-mono), ui-monospace, monospace',
  },
  {
    id: "fira",
    label: "Fira Code",
    family: 'var(--font-fira-code), ui-monospace, monospace',
  },
  {
    id: "source",
    label: "Source Code Pro",
    family: 'var(--font-source-code), ui-monospace, monospace',
  },
] as const;

export type CodeFontId = (typeof CODE_FONTS)[number]["id"];

export function loadCodeTheme(): CodeThemeId {
  if (typeof window === "undefined") return "vscDarkPlus";
  const stored = localStorage.getItem(CODE_THEME_STORAGE_KEY);
  if (CODE_THEMES.some((t) => t.id === stored)) return stored as CodeThemeId;
  return "vscDarkPlus";
}

export function loadCodeFont(): CodeFontId {
  if (typeof window === "undefined") return "system";
  const stored = localStorage.getItem(CODE_FONT_STORAGE_KEY);
  if (CODE_FONTS.some((f) => f.id === stored)) return stored as CodeFontId;
  return "system";
}

export function saveCodeTheme(id: CodeThemeId): void {
  localStorage.setItem(CODE_THEME_STORAGE_KEY, id);
}

export function saveCodeFont(id: CodeFontId): void {
  localStorage.setItem(CODE_FONT_STORAGE_KEY, id);
}

export function getCodeTheme(id: CodeThemeId) {
  return CODE_THEMES.find((t) => t.id === id) ?? CODE_THEMES[0];
}

export function getCodeFont(id: CodeFontId) {
  return CODE_FONTS.find((f) => f.id === id) ?? CODE_FONTS[0];
}

export function codeEditorSelectionStyle(theme: (typeof CODE_THEMES)[number]): CSSProperties {
  return {
    ["--code-selection-bg" as string]: theme.selectionBg,
    ["--code-selection-fg" as string]: theme.selectionFg,
  };
}
