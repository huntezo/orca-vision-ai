import { Suspense, lazy } from "react";

const TreatmentAssistantPage = lazy(() => import("@/pages/TreatmentAssistantPage"));

/**
 * Demo wrapper for the Treatment Assistant — no auth required.
 * Uses a fake caseId so the page renders with mock/sample data.
 */
export default function DemoTreatmentAssistantPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Demo banner */}
      <div className="bg-primary text-primary-foreground text-center py-2 text-sm font-medium">
        🧪 Demo Mode — No authentication required. Data shown is simulated.
      </div>
      <div className="max-w-7xl mx-auto p-6">
        <Suspense fallback={<div className="p-6 text-muted-foreground">Loading treatment assistant…</div>}>
          <TreatmentAssistantPage />
        </Suspense>
      </div>
    </div>
  );
}
