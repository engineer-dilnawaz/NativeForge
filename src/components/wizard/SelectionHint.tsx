import { cn } from "@/lib/utils";

type Props = {
  text: string;
  className?: string;
};

export function SelectionHint({ text, className }: Props) {
  return (
    <p
      className={cn(
        "font-mono text-xs leading-relaxed text-muted-foreground",
        className,
      )}
    >
      <span className="text-primary/80">→</span> {text}
    </p>
  );
}
