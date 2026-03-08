import { type ReactNode } from "react";
import { FeatureGate } from "@/components/feature-gate/FeatureGate";
import { type FeatureKey } from "@/hooks/use-feature-gate";

interface GatedRouteProps {
  feature: FeatureKey;
  children: ReactNode;
}

/** Wraps a route's element with a FeatureGate overlay */
export function GatedRoute({ feature, children }: GatedRouteProps) {
  return (
    <FeatureGate feature={feature}>
      {children}
    </FeatureGate>
  );
}
