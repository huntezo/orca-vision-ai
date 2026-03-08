import { type ReactNode, useState } from "react";
import { useFeatureGate, type FeatureKey, FEATURE_META } from "@/hooks/use-feature-gate";
import { Lock, Sparkles, Send, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useCreateUpgradeRequest, useMyUpgradeRequests } from "@/hooks/use-upgrade-requests";
import { toast } from "sonner";

interface FeatureGateProps {
  feature: FeatureKey;
  children: ReactNode;
  hideWhenLocked?: boolean;
}

export function FeatureGate({ feature, children, hideWhenLocked }: FeatureGateProps) {
  const { features, planName, tenantId, loading } = useFeatureGate();
  const [showDialog, setShowDialog] = useState(false);

  if (loading) return <>{children}</>;

  const enabled = features[feature];
  if (enabled) return <>{children}</>;
  if (hideWhenLocked) return null;

  const meta = FEATURE_META[feature];

  return (
    <>
      <div className="relative rounded-lg border border-border bg-muted/30 overflow-hidden">
        <div className="pointer-events-none select-none blur-sm opacity-40 max-h-[400px] overflow-hidden">
          {children}
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-background/60 backdrop-blur-[2px]">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted border border-border">
            <Lock className="h-6 w-6 text-muted-foreground" />
          </div>
          <div className="text-center max-w-sm px-4">
            <h3 className="text-base font-semibold text-foreground">{meta.label}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{meta.description}</p>
          </div>
          <Button variant="default" size="sm" className="gap-2" onClick={() => setShowDialog(true)}>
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
        tenantId={tenantId}
      />
    </>
  );
}

interface UpgradeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  feature: FeatureKey;
  currentPlan: string | null;
  tenantId: string | null;
}

function UpgradeDialog({ open, onOpenChange, feature, currentPlan, tenantId }: UpgradeDialogProps) {
  const meta = FEATURE_META[feature];
  const [message, setMessage] = useState("");
  const createRequest = useCreateUpgradeRequest();
  const { data: myRequests } = useMyUpgradeRequests();

  const existingRequest = myRequests?.find(
    (r: any) => r.feature_key === feature && r.status === "pending"
  );

  const handleSubmit = async () => {
    if (!tenantId) {
      toast.error("No organization found. Please contact support.");
      return;
    }
    try {
      await createRequest.mutateAsync({ featureKey: feature, message, tenantId });
      toast.success("Upgrade request sent to your administrator");
      setMessage("");
    } catch {
      toast.error("Failed to submit request. Please try again.");
    }
  };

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

        <div className="space-y-4 pt-2">
          <p className="text-sm text-muted-foreground">{meta.description}</p>

          {existingRequest ? (
            <div className="rounded-lg border border-border bg-muted/50 p-4 flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-foreground">Request already submitted</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Your upgrade request is pending review by your administrator. You'll be notified once it's processed.
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Message to your administrator <span className="text-muted-foreground font-normal">(optional)</span>
                </label>
                <Textarea
                  placeholder="Explain why you need this feature…"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={3}
                  maxLength={500}
                />
              </div>
              <Button
                className="w-full gap-2"
                onClick={handleSubmit}
                disabled={createRequest.isPending}
              >
                <Send className="h-3.5 w-3.5" />
                {createRequest.isPending ? "Sending…" : "Request Upgrade"}
              </Button>
            </>
          )}

          <div className="flex justify-end">
            <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
              {existingRequest ? "Close" : "Not now"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
