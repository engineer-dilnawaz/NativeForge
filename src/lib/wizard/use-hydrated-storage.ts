"use client";

import { useLayoutEffect, useState } from "react";

import type { WizardPayload } from "@/lib/generator/types";
import { loadWizardDraft } from "@/lib/wizard/draft-storage";
import {
  loadRecentConfigs,
  type RecentConfigEntry,
} from "@/lib/wizard/recent-configs";

/**
 * Reads wizard draft/recent from localStorage only after mount so SSR HTML
 * matches the first client render (avoids hydration mismatch).
 */
export function useHydratedWizardStorage() {
  const [draftBanner, setDraftBanner] = useState<WizardPayload | null>(null);
  const [recent, setRecent] = useState<RecentConfigEntry[]>([]);
  const [ready, setReady] = useState(false);

  useLayoutEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional post-hydration localStorage read
    setRecent(loadRecentConfigs());
    setDraftBanner(loadWizardDraft());
    setReady(true);
  }, []);

  return {
    draftBanner,
    setDraftBanner,
    recent,
    setRecent,
    ready,
  };
}
