import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 surface-overlay backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="group flex items-center gap-2.5 focus-forge rounded-lg outline-none"
        >
          <span
            className="squircle flex size-8 items-center justify-center bg-primary text-sm font-bold text-primary-foreground"
            aria-hidden
          >
            N
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">
            NativeForge
          </span>
        </Link>
        <nav className="flex items-center gap-2">
          <Link
            href="/wizard"
            className={cn(
              buttonVariants({ variant: "default", size: "sm" }),
              "squircle",
            )}
          >
            Open generator
          </Link>
        </nav>
      </div>
    </header>
  );
}
