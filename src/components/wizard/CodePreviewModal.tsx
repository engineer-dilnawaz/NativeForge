"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import {
  CODE_FONTS,
  CODE_THEMES,
  codeEditorSelectionStyle,
  getCodeFont,
  getCodeTheme,
  loadCodeFont,
  loadCodeTheme,
  saveCodeFont,
  saveCodeTheme,
  type CodeFontId,
  type CodeThemeId,
} from "@/lib/code-preview-preferences";
import { formatCodePreview } from "@/lib/format-code-preview";
import { cn } from "@/lib/utils";

const SyntaxHighlighter = dynamic(
  () =>
    import("react-syntax-highlighter").then((m) => m.Prism),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-48 items-center justify-center font-mono text-sm text-white/50">
        Loading editor…
      </div>
    ),
  },
);

type Props = {
  open: boolean;
  filePath: string | null;
  content: string;
  onClose: () => void;
};

function languageFromPath(path: string): string {
  const ext = path.split(".").pop()?.toLowerCase() ?? "";
  const map: Record<string, string> = {
    tsx: "tsx",
    ts: "typescript",
    jsx: "jsx",
    js: "javascript",
    mjs: "javascript",
    cjs: "javascript",
    json: "json",
    md: "markdown",
    css: "css",
    html: "html",
    xml: "xml",
    yml: "yaml",
    yaml: "yaml",
    sh: "bash",
    gitignore: "text",
  };
  return map[ext] ?? "text";
}

function ToolbarSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly { id: string; label: string }[];
}) {
  return (
    <label className="flex items-center gap-2 text-[11px] text-white/55">
      <span className="shrink-0">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-7 max-w-[10.5rem] cursor-pointer truncate rounded-md border border-white/10 bg-white/5 px-2 font-mono text-[11px] text-white/90 outline-none transition-colors hover:bg-white/10 focus:border-white/25 focus:ring-1 focus:ring-white/20"
      >
        {options.map((o) => (
          <option key={o.id} value={o.id} className="bg-neutral-900 text-white">
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function CodePreviewModal({ open, filePath, content, onClose }: Props) {
  const [themeId, setThemeId] = useState<CodeThemeId>("vscDarkPlus");
  const [fontId, setFontId] = useState<CodeFontId>("system");
  const [displayCode, setDisplayCode] = useState(content);
  const [formatting, setFormatting] = useState(false);

  useEffect(() => {
    setThemeId(loadCodeTheme());
    setFontId(loadCodeFont());
  }, []);

  useEffect(() => {
    saveCodeTheme(themeId);
  }, [themeId]);

  useEffect(() => {
    saveCodeFont(fontId);
  }, [fontId]);

  useEffect(() => {
    if (!open || !filePath) {
      setDisplayCode(content);
      return;
    }

    let cancelled = false;
    setFormatting(true);
    void formatCodePreview(content, filePath).then((formatted) => {
      if (!cancelled) {
        setDisplayCode(formatted);
        setFormatting(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [open, content, filePath]);

  const theme = getCodeTheme(themeId);
  const font = getCodeFont(fontId);
  const language = filePath ? languageFromPath(filePath) : "text";
  const fileName = filePath?.split("/").pop() ?? "Untitled";

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <DialogContent
        showCloseButton={false}
        className={cn(
          "flex h-[min(88vh,840px)] w-[min(94vw,62rem)] max-w-[min(94vw,62rem)] flex-col gap-0 overflow-hidden p-0",
          "rounded-2xl border border-black/25 bg-transparent shadow-2xl ring-0 sm:max-w-[min(94vw,62rem)]",
        )}
      >
        <div
          className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl"
          style={{ boxShadow: "0 25px 80px rgba(0,0,0,0.45)" }}
        >
          {/* macOS title bar */}
          <div
            className="flex h-11 shrink-0 items-center gap-3 border-b border-black/20 px-4"
            style={{ backgroundColor: theme.titleBar }}
          >
            <div className="flex shrink-0 items-center gap-2" aria-hidden>
              <button
                type="button"
                title="Close"
                aria-label="Close preview"
                onClick={onClose}
                className="size-3 rounded-full bg-[#ff5f57] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.12)] transition-transform hover:scale-110"
              />
              <span className="size-3 rounded-full bg-[#febc2e] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)]" />
              <span className="size-3 rounded-full bg-[#28c840] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)]" />
            </div>

            <div className="min-w-0 flex-1 text-center">
              <p className="truncate font-mono text-[13px] font-medium text-white/90">
                {fileName}
              </p>
              {filePath && filePath !== fileName ? (
                <p className="truncate font-mono text-[10px] text-white/40">
                  {filePath}
                </p>
              ) : null}
            </div>

            <div className="w-[52px] shrink-0" aria-hidden />
          </div>

          {/* Toolbar — theme & font (persisted per machine) */}
          <div
            className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-black/15 px-4 py-2"
            style={{ backgroundColor: theme.titleBar }}
          >
            <ToolbarSelect
              label="Theme"
              value={themeId}
              onChange={(v) => setThemeId(v as CodeThemeId)}
              options={CODE_THEMES}
            />
            <ToolbarSelect
              label="Font"
              value={fontId}
              onChange={(v) => setFontId(v as CodeFontId)}
              options={CODE_FONTS}
            />
            <span className="ml-auto hidden font-mono text-[10px] text-white/35 sm:inline">
              Preferences saved on this device
            </span>
          </div>

          {/* Editor surface */}
          <div
            className="code-preview-editor relative min-h-0 flex-1 overflow-hidden"
            style={{
              backgroundColor: theme.surface,
              ...codeEditorSelectionStyle(theme),
            }}
          >
            {formatting ? (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/25 backdrop-blur-[1px]">
                <span className="rounded-lg border border-white/10 bg-black/50 px-3 py-1.5 font-mono text-xs text-white/85">
                  Formatting with Prettier…
                </span>
              </div>
            ) : null}

            <div className="h-full overflow-auto">
              <SyntaxHighlighter
                key={`${themeId}-${fontId}-${filePath}`}
                language={language}
                style={theme.style}
                showLineNumbers
                wrapLongLines={false}
                customStyle={{
                  margin: 0,
                  padding: "1.25rem 1.5rem",
                  fontSize: "13px",
                  lineHeight: 1.7,
                  fontFamily: font.family,
                  backgroundColor: "transparent",
                  minHeight: "100%",
                }}
                codeTagProps={{
                  style: {
                    backgroundColor: "transparent",
                    fontFamily: "inherit",
                  },
                }}
                lineNumberContainerStyle={{
                  backgroundColor: "rgba(0,0,0,0.22)",
                  paddingTop: "1.25rem",
                  paddingBottom: "1.25rem",
                  minWidth: "3.5rem",
                  borderRight: "1px solid rgba(255,255,255,0.06)",
                }}
                lineNumberStyle={{
                  minWidth: "2.5em",
                  paddingRight: "1.25em",
                  paddingLeft: "0.5em",
                  color: "rgba(255,255,255,0.32)",
                  userSelect: "none",
                  backgroundColor: "transparent",
                  textAlign: "right",
                  fontFamily: font.family,
                }}
                PreTag={({ children, ...props }) => (
                  <pre
                    {...props}
                    className={cn("!m-0 !bg-transparent", props.className)}
                  >
                    {children}
                  </pre>
                )}
              >
                {displayCode}
              </SyntaxHighlighter>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
