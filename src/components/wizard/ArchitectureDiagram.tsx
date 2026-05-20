import type { AppRuntime, ArchitectureId } from "@/lib/generator/types";
import { cn } from "@/lib/utils";

type Props = {
  architecture: ArchitectureId;
  runtime: AppRuntime;
  selected?: boolean;
};

type TreeLine = { indent: number; name: string; isDir?: boolean };

function getTreeLines(
  architecture: ArchitectureId,
  runtime: AppRuntime,
): TreeLine[] {
  if (architecture === "feature-based") {
    return runtime === "expo"
      ? [
          { indent: 0, name: "app/", isDir: true },
          { indent: 1, name: "(tabs)/", isDir: true },
          { indent: 2, name: "index.tsx" },
          { indent: 0, name: "features/", isDir: true },
          { indent: 1, name: "home/", isDir: true },
          { indent: 2, name: "screens/" },
        ]
      : [
          { indent: 0, name: "src/", isDir: true },
          { indent: 1, name: "features/", isDir: true },
          { indent: 2, name: "home/", isDir: true },
          { indent: 3, name: "screens/" },
          { indent: 3, name: "store.ts" },
        ];
  }

  if (architecture === "atomic") {
    return runtime === "expo"
      ? [
          { indent: 0, name: "components/", isDir: true },
          { indent: 1, name: "atoms/" },
          { indent: 1, name: "molecules/" },
          { indent: 1, name: "organisms/" },
          { indent: 0, name: "screens/" },
          { indent: 0, name: "app/", isDir: true },
        ]
      : [
          { indent: 0, name: "src/components/", isDir: true },
          { indent: 1, name: "atoms/" },
          { indent: 1, name: "molecules/" },
          { indent: 0, name: "src/screens/" },
        ];
  }

  return runtime === "expo"
    ? [
        { indent: 0, name: "models/" },
        { indent: 0, name: "controllers/" },
        { indent: 0, name: "views/" },
        { indent: 0, name: "app/", isDir: true },
      ]
    : [
        { indent: 0, name: "src/models/" },
        { indent: 0, name: "src/controllers/" },
        { indent: 0, name: "src/views/" },
      ];
}

export function ArchitectureDiagram({
  architecture,
  runtime,
  selected = false,
}: Props) {
  const lines = getTreeLines(architecture, runtime);

  return (
    <div
      className={cn(
        "wizard-blueprint squircle overflow-hidden px-3 py-2.5 font-mono text-[10px] leading-relaxed",
        selected ? "text-foreground" : "text-muted-foreground/60",
      )}
      aria-hidden
    >
      <svg
        className="mb-1.5 w-full"
        viewBox="0 0 120 4"
        preserveAspectRatio="none"
        role="presentation"
      >
        <line
          x1="0"
          y1="2"
          x2="120"
          y2="2"
          stroke="currentColor"
          strokeWidth="1"
          strokeOpacity={selected ? 0.35 : 0.15}
          strokeDasharray="3 2"
        />
      </svg>
      <ul className="space-y-0.5">
        {lines.map((line) => (
          <li
            key={`${line.indent}-${line.name}`}
            className="flex items-center gap-1"
            style={{ paddingLeft: `${line.indent * 0.65}rem` }}
          >
            <span
              className={cn(
                "opacity-50",
                line.isDir ? "text-primary" : undefined,
              )}
            >
              {line.isDir ? "▸" : "·"}
            </span>
            <span className={line.isDir ? "font-medium" : undefined}>
              {line.name}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
