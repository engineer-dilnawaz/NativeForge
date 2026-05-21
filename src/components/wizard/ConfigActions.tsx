"use client";

import { useRef, useState } from "react";
import { Download, Link2, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { WizardPayload } from "@/lib/generator/types";
import {
  buildShareUrl,
  downloadConfigJson,
  importConfigJsonFile,
} from "@/lib/wizard/config-share";
import { trackClientEvent } from "@/lib/analytics/track-client";

type Props = {
  payload: WizardPayload;
  onImport: (payload: WizardPayload) => void;
};

export function ConfigActions({ payload, onImport }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [shareMsg, setShareMsg] = useState<string | null>(null);

  async function copyShareLink() {
    const url = buildShareUrl(payload);
    if (!url) {
      setShareMsg("Config too large for URL — export JSON instead.");
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setShareMsg("Link copied.");
      void trackClientEvent("config_shared", { path: "/wizard" });
    } catch {
      setShareMsg("Could not copy link.");
    }
    setTimeout(() => setShareMsg(null), 3000);
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => void copyShareLink()}>
          <Link2 className="size-3.5" />
          Copy share link
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            downloadConfigJson(payload);
            void trackClientEvent("config_exported", { path: "/wizard" });
          }}
        >
          <Download className="size-3.5" />
          Export JSON
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => fileRef.current?.click()}
        >
          <Upload className="size-3.5" />
          Import JSON
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const imported = await importConfigJsonFile(file);
            if (imported) {
              onImport(imported);
              void trackClientEvent("config_imported", { path: "/wizard" });
            } else {
              setShareMsg("Invalid config file.");
              setTimeout(() => setShareMsg(null), 3000);
            }
            e.target.value = "";
          }}
        />
      </div>
      {shareMsg ? (
        <p className="text-xs text-muted-foreground">{shareMsg}</p>
      ) : null}
    </div>
  );
}
