import Link from "next/link";

import { site } from "@/config/site";

export const metadata = {
  title: `Terms of use — ${site.name}`,
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-2xl flex-1 px-4 py-12 sm:px-6">
      <article className="animate-rise prose prose-sm max-w-none text-foreground">
        <h1 className="font-display text-2xl font-semibold">Terms of use</h1>
        <p className="mt-4 text-muted-foreground leading-relaxed">
          {site.name} is provided as-is for generating starter project archives.
          You are responsible for reviewing generated code, licenses of selected
          dependencies, and compliance with your organization&apos;s policies
          before use in production.
        </p>
        <p className="mt-4 text-muted-foreground leading-relaxed">
          We do not guarantee uninterrupted availability. Generated ZIP contents
          reflect your wizard choices at the time of download.
        </p>
        <p className="mt-6">
          <Link href="/" className="text-primary transition-colors hover:underline">
            ← Back to home
          </Link>
        </p>
      </article>
    </main>
  );
}
