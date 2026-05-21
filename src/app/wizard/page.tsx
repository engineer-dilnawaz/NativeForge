import { Suspense } from "react";

import { WizardForm } from "@/components/wizard/WizardForm";

export default function WizardPage() {
  return (
    <main className="flex flex-1 flex-col">
      <Suspense fallback={<p className="p-6 text-sm text-muted-foreground">Loading wizard…</p>}>
        <WizardForm />
      </Suspense>
    </main>
  );
}
