import { useState } from "react";
import { useTenantUpgradeRequests, useReviewUpgradeRequest } from "@/hooks/use-upgrade-requests";
import { FEATURE_META, type FeatureKey } from "@/hooks/use-feature-gate";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle, XCircle, Sparkles, Clock } from "lucide-react";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

interface Props {
  tenantId: string;
}

export function UpgradeRequestsList({ tenantId }: Props) {
  const { data: requests, isLoading } = useTenantUpgradeRequests(tenantId);
  const review = useReviewUpgradeRequest();
  const [reviewingId, setReviewingId] = useState<string | null>(null);

  const handleReview = async (id: string, status: "approved" | "rejected") => {
    setReviewingId(id);
    try {
      await review.mutateAsync({ requestId: id, status });
      toast.success(`Request ${status}`);
    } catch {
      toast.error("Failed to update request");
    }
    setReviewingId(null);
  };

  if (isLoading) return <div className="text-sm text-muted-foreground p-4">Loading…</div>;

  const pending = requests?.filter((r: any) => r.status === "pending") ?? [];
  const resolved = requests?.filter((r: any) => r.status !== "pending") ?? [];

  if (!requests?.length) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
        <Sparkles className="h-8 w-8 mb-2" />
        <p className="text-sm">No upgrade requests</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {pending.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Pending ({pending.length})</p>
          {pending.map((req: any) => {
            const meta = FEATURE_META[req.feature_key as FeatureKey];
            return (
              <div key={req.id} className="rounded-lg border border-border p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary" />
                    <span className="text-sm font-medium text-foreground">{meta?.label ?? req.feature_key}</span>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    <Clock className="h-3 w-3 mr-1" />
                    {formatDistanceToNow(new Date(req.created_at), { addSuffix: true })}
                  </Badge>
                </div>
                {req.message && (
                  <p className="text-sm text-muted-foreground bg-muted/50 rounded p-2">{req.message}</p>
                )}
                <div className="flex gap-2 justify-end">
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1"
                    disabled={reviewingId === req.id}
                    onClick={() => handleReview(req.id, "rejected")}
                  >
                    <XCircle className="h-3.5 w-3.5" /> Decline
                  </Button>
                  <Button
                    size="sm"
                    className="gap-1"
                    disabled={reviewingId === req.id}
                    onClick={() => handleReview(req.id, "approved")}
                  >
                    <CheckCircle className="h-3.5 w-3.5" /> Approve
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {resolved.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Resolved ({resolved.length})</p>
          {resolved.slice(0, 5).map((req: any) => {
            const meta = FEATURE_META[req.feature_key as FeatureKey];
            return (
              <div key={req.id} className="rounded-lg border border-border p-3 flex items-center justify-between opacity-70">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-foreground">{meta?.label ?? req.feature_key}</span>
                </div>
                <Badge variant={req.status === "approved" ? "default" : "destructive"} className="text-xs capitalize">
                  {req.status}
                </Badge>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
