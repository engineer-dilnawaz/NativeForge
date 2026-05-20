import Link from "next/link";
import { ArrowRightIcon, LayersIcon, PackageIcon, ZapIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const highlights = [
  {
    icon: ZapIcon,
    title: "Minutes, not days",
    body: "Pick runtime, packages, and architecture — get a runnable ZIP without boilerplate archaeology.",
  },
  {
    icon: PackageIcon,
    title: "Opinionated modules",
    body: "Navigation, state, i18n, NativeWind, and more wired the way production teams actually structure apps.",
  },
  {
    icon: LayersIcon,
    title: "Live structure preview",
    body: "See folders and files update as you toggle options, then inspect generated source before download.",
  },
] as const;

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <section className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-12 px-4 py-16 sm:px-6 sm:py-24">
        <div
          className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-accent-subtle blur-3xl animate-shimmer"
          aria-hidden
        />

        <div className="max-w-2xl animate-rise">
          <p className="mb-4 text-sm font-medium tracking-wide text-muted-foreground uppercase">
            Expo & React Native CLI
          </p>
          <h1 className="font-display text-4xl leading-[1.08] font-semibold tracking-tight sm:text-5xl lg:text-[3.25rem]">
            Forge your next native app{" "}
            <span className="text-primary">in one pass</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            NativeForge turns your stack choices into a production-ready
            TypeScript starter — configured, foldered, and ready to unzip and
            run.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/wizard"
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                "group squircle-lg micro-interactive gap-2 px-5",
              )}
            >
              Start generator
              <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <span className="text-sm text-muted-foreground">
              No account · ZIP download
            </span>
          </div>
        </div>

        <ul className="grid gap-4 sm:grid-cols-3">
          {highlights.map((item, i) => (
            <li
              key={item.title}
              className={cn(
                "squircle-lg micro-lift surface-sunken flex flex-col gap-3 p-5",
                i === 0 && "animate-rise-delay-1",
                i === 1 && "animate-rise-delay-2",
                i === 2 && "animate-rise-delay-3",
              )}
            >
              <span className="squircle flex size-10 items-center justify-center bg-accent-muted text-primary transition-transform duration-300 group-hover:scale-105">
                <item.icon className="size-5" aria-hidden />
              </span>
              <h2 className="font-display text-base font-semibold">
                {item.title}
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {item.body}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
