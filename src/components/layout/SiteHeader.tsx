import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 surface-overlay backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center px-4 sm:px-6">
        <Link
          href="/"
          className="group micro-interactive flex items-center gap-2.5 rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <span
            className="squircle flex size-8 items-center justify-center bg-primary text-sm font-bold text-primary-foreground transition-transform duration-300 group-hover:scale-105"
            aria-hidden
          >
            N
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">
            NativeForge
          </span>
        </Link>
        {/* Future: theme, fonts, gradients toolbar */}
      </div>
    </header>
  );
}
