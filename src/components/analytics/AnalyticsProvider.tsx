"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { trackClientEvent } from "@/lib/analytics/track-client";

const SKIP_PATH_PREFIXES = ["/api", "/_next"];

export function AnalyticsProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);
  const wizardTracked = useRef(false);

  useEffect(() => {
    if (!pathname || SKIP_PATH_PREFIXES.some((p) => pathname.startsWith(p))) {
      return;
    }
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;

    void trackClientEvent("page_view", { path: pathname });

    if (pathname === "/wizard" && !wizardTracked.current) {
      wizardTracked.current = true;
      void trackClientEvent("wizard_open", { path: pathname });
    }
  }, [pathname]);

  return children;
}
