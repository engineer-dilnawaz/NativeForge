import Link from "next/link";

import { owner, site } from "@/config/site";

const ownerEmail = owner.email.replace(/^mailto:/, "");

export const metadata = {
  title: `Terms of use — ${site.name}`,
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-2xl flex-1 px-4 py-12 sm:px-6">
      <article className="animate-rise prose prose-sm max-w-none text-foreground">
        <h1 className="font-display text-2xl font-semibold">Terms of use</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Last updated: May 2026
        </p>

        <h2 className="mt-8 font-display text-lg font-semibold">
          Ownership &amp; intellectual property
        </h2>
        <p className="mt-3 text-muted-foreground leading-relaxed">
          Copyright © 2026 {owner.name}. All rights reserved.
        </p>
        <p className="mt-3 text-muted-foreground leading-relaxed">
          {site.name} — including this website, its branding, user interface,
          source code, documentation, and related assets — is owned exclusively
          by {owner.name} unless otherwise agreed in writing. Nothing on this
          site is open source by default.
        </p>
        <p className="mt-3 text-muted-foreground leading-relaxed">
          You may not copy, modify, distribute, deploy, sublicense, sell, or
          otherwise use any part of {site.name} without prior written permission
          from the owner. Unauthorized use may violate applicable copyright and
          other laws.
        </p>
        <p className="mt-3 text-muted-foreground leading-relaxed">
          To request permission for any use (personal, commercial, fork,
          deployment, derivative work, or other), contact{" "}
          <a
            href={owner.email}
            className="text-primary transition-colors hover:underline"
          >
            {ownerEmail}
          </a>{" "}
          before proceeding.
        </p>

        <h2 className="mt-8 font-display text-lg font-semibold">
          Using the generator
        </h2>
        <p className="mt-3 text-muted-foreground leading-relaxed">
          {site.name} is provided as-is for generating starter project archives.
          You are responsible for reviewing generated code, licenses of selected
          dependencies, and compliance with your organization&apos;s policies
          before use in production.
        </p>
        <p className="mt-3 text-muted-foreground leading-relaxed">
          Generated ZIP contents reflect your wizard choices at the time of
          download. Ownership of code you generate for your own projects remains
          with you; these terms govern the {site.name} website and service, not
          your downstream applications unless they incorporate {site.name} assets
          without permission.
        </p>

        <h2 className="mt-8 font-display text-lg font-semibold">Availability</h2>
        <p className="mt-3 text-muted-foreground leading-relaxed">
          We do not guarantee uninterrupted availability of the website or
          download API.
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
