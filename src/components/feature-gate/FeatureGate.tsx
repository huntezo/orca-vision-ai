import { type ReactNode } from "react";
import { useFeatureGate, type FeatureKey, FEATURE_META } from "@/hooks/use-feature-gate";
import { Lock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription
} from "@/components/ui/dialog";
import { useState } from "react";

interface FeatureGateProps {
  feature: FeatureKey;
  children: ReactNode;
  /** If true, renders nothing instead of the locked overlay */
  hideWhenLocked?: boolean;
}

export function FeatureGate({ feature, children, hideWhenLocked }: FeatureGateProps) {
  const { features, planName, loading } = useFeatureGate();
  const [showDialog, setShowDialog] = useState(false);

  if (loading) return <>{children}</>;

  const enabled = features[feature];
  if (enabled) return <>{children}</>;
  if (hideWhenLocked) return null;

  const meta = FEATURE_META[feature];

  return (
    <>
      <div className="relative rounded-lg border border-border bg-muted/30 overflow-hidden">
        {/* Blurred content preview */}
        <div className="pointer-events-none select-none blur-sm opacity-40 max-h-[400px] overflow-hidden">
          {children}
        </div>

        {/* Lock overlay */}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-background/60 backdrop-blur-[2px]">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted border border-border">
            <Lock className="h-6 w-6 text-muted-foreground" />
          </div>
          <div className="text-center max-w-sm px-4">
            <h3 className="text-base font-semibold text-foreground">{meta.label}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{meta.description}</p>
          </div>
          <Button
            variant="default"
            size="sm"
            className="gap-2"
            onClick={() => setShowDialog(true)}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Upgrade to unlock
          </Button>
        </div>
      </div>

      <UpgradeDialog
        open={showDialog}
        onOpenChange={setShowDialog}
        feature={feature}
        currentPlan={planName}
      />
    </>
  );
}

interface UpgradeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  feature: FeatureKey;
  currentPlan: string | null;
}

function UpgradeDialog({ open, onOpenChange, feature, currentPlan }: UpgradeDialogProps) {
  const meta = FEATURE_META[feature];
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Upgrade Required
          </DialogTitle>
          <DialogDescription>
            <strong>{meta.label}</strong> is not included in your current plan
            {currentPlan && <> (<span className="font-medium">{currentPlan}</span>)</>}.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 pt-2">
          <p className="text-sm text-muted-foreground">{meta.description}</p>
          <div className="rounded-lg border border-border bg-muted/50 p-4 text-sm">
            <p className="font-medium text-foreground">To enable this feature:</p>
            <ul className="mt-2 list-disc list-inside space-y-1 text-muted-foreground">
              <li>Contact your administrator to upgrade your plan</li>
              <li>Or request a feature add-on for your current subscription</li>
            </ul>
          </div>
          <div className="flex justify-end">
            <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
              Got it
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
