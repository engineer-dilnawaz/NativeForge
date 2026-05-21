"use client";

import dynamic from "next/dynamic";
import { useEffect, useLayoutEffect, useState } from "react";

import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  () => import("react-syntax-highlighter").then((m) => m.Prism),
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
    <div className="flex items-center gap-2">
      <Label className="shrink-0 text-[11px] font-normal text-white/55">
        {label}
      </Label>
      <Select
        value={value}
        onValueChange={(v) => {
          if (v != null) onChange(String(v));
        }}
      >
        <SelectTrigger
          size="sm"
          className="squircle h-7 w-[10.5rem] border-white/15 bg-white/10 font-mono text-[11px] text-white/90 hover:bg-white/15 focus-visible:border-white/40 focus-visible:ring-white/20 data-placeholder:text-white/50"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="font-mono text-xs">
          {options.map((o) => (
            <SelectItem key={o.id} value={o.id}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export function CodePreviewModal({ open, filePath, content, onClose }: Props) {
  const [themeId, setThemeId] = useState<CodeThemeId>("vscDarkPlus");
  const [fontId, setFontId] = useState<CodeFontId>("system");

  useLayoutEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- load editor prefs when modal opens
    setThemeId(loadCodeTheme());
    setFontId(loadCodeFont());
  }, [open]);
  const [formatted, setFormatted] = useState<{
    key: string;
    code: string;
  } | null>(null);

  useEffect(() => {
    saveCodeTheme(themeId);
  }, [themeId]);

  useEffect(() => {
    saveCodeFont(fontId);
  }, [fontId]);

  const formatKey = open && filePath ? `${filePath}:${content}` : null;

  useEffect(() => {
    if (!formatKey || !filePath) return;

    let cancelled = false;
    void formatCodePreview(content, filePath).then((code) => {
      if (!cancelled) {
        setFormatted({ key: formatKey, code });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [formatKey, content, filePath]);

  const displayCode =
    !formatKey || formatted?.key !== formatKey ? content : formatted.code;
  const formatting = formatKey !== null && formatted?.key !== formatKey;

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
          "flex h-[min(88vh,840px)] w-[min(94vw,62rem)] max-w-[min(94vw,62rem)] flex-col gap-0 overflow-hidden bg-transparent p-0 sm:max-w-[min(94vw,62rem)]",
        )}
      >
        <div className="squircle-xl flex min-h-0 flex-1 flex-col overflow-hidden bg-popover">
          <div
            className="flex h-11 shrink-0 items-center gap-3 px-4"
            style={{ backgroundColor: theme.titleBar }}
          >
            <div className="flex shrink-0 items-center gap-2" aria-hidden>
              <button
                type="button"
                title="Close"
                aria-label="Close preview"
                onClick={onClose}
                className="size-3 rounded-full bg-[#ff5f57] transition-transform hover:scale-110"
              />
              <span className="size-3 rounded-full bg-[#febc2e]" />
              <span className="size-3 rounded-full bg-[#28c840]" />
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

          <div
            className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2"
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

          <div
            className="code-preview-editor relative min-h-0 flex-1 overflow-hidden"
            style={{
              backgroundColor: theme.surface,
              ...codeEditorSelectionStyle(theme),
            }}
          >
            {formatting ? (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/25 backdrop-blur-[1px]">
                <span className="squircle bg-black/50 px-3 py-1.5 font-mono text-xs text-white/85">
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
