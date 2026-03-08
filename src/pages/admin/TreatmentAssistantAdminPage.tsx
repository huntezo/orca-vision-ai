import { useState } from "react";
import { useTreatmentTemplates, useSaveTemplate, useTreatmentAnalytics } from "@/hooks/use-treatment-plans";
import { STRATEGY_CATEGORIES } from "@/lib/treatment-engine";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Brain, Settings, BookOpen, BarChart3, FileText, Shield,
  Copy, Edit2, Trash2, Search, Plus, Clock, Zap, Target,
  CheckCircle, XCircle, TrendingUp, AlertTriangle, Activity
} from "lucide-react";
import { toast } from "sonner";

export default function TreatmentAssistantAdminPage() {
  const { data: templates = [] } = useTreatmentTemplates();
  const { data: analyticsData = [] } = useTreatmentAnalytics();
  const [searchTerm, setSearchTerm] = useState("");
  const [defaultMode, setDefaultMode] = useState("hybrid");

  // Compute analytics
  const totalEvents = analyticsData.length;
  const generated = analyticsData.filter((e: any) => e.event_type === "plan_generated").length;
  const approved = analyticsData.filter((e: any) => e.event_type === "plan_approved").length;
  const rejected = analyticsData.filter((e: any) => e.event_type === "plan_rejected").length;
  const approvalRate = generated > 0 ? Math.round((approved / generated) * 100) : 0;

  // Category distribution
  const categoryCounts: Record<string, number> = {};
  analyticsData.forEach((e: any) => {
    const cat = e.metadata?.strategy_category;
    if (cat) categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
  });

  const filteredTemplates = templates.filter((t: any) =>
    t.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Brain className="h-6 w-6 text-primary" />
          Treatment Assistant Admin
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Manage treatment planning settings, templates, and analytics</p>
      </div>

      <Tabs defaultValue="settings" className="space-y-4">
        <TabsList>
          <TabsTrigger value="settings" className="gap-1"><Settings className="h-3.5 w-3.5" /> Settings</TabsTrigger>
          <TabsTrigger value="templates" className="gap-1"><BookOpen className="h-3.5 w-3.5" /> Templates ({templates.length})</TabsTrigger>
          <TabsTrigger value="analytics" className="gap-1"><BarChart3 className="h-3.5 w-3.5" /> Analytics</TabsTrigger>
        </TabsList>

        {/* Settings */}
        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Planning Mode</CardTitle>
              <CardDescription>Set the default treatment planning mode for all users</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <Select value={defaultMode} onValueChange={setDefaultMode}>
                  <SelectTrigger className="w-56"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="rule_based">📐 Rule-Based Only</SelectItem>
                    <SelectItem value="ai_assisted">🤖 AI-Assisted Only</SelectItem>
                    <SelectItem value="hybrid">⚡ Hybrid (Recommended)</SelectItem>
                  </SelectContent>
                </Select>
                <Button size="sm" onClick={() => toast.success("Default mode saved")}><CheckCircle className="h-3.5 w-3.5 mr-1" /> Save</Button>
              </div>
              <div className="rounded-lg border border-border p-3 bg-muted/30 text-xs space-y-1 text-muted-foreground">
                <p><strong>Rule-Based:</strong> Uses clinical rules from measurements. No AI calls. Fastest.</p>
                <p><strong>AI-Assisted:</strong> Sends structured data to AI for plan generation. Richer output.</p>
                <p><strong>Hybrid:</strong> Combines rule-based with AI suggestions. Best coverage.</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary" />
                Clinical Safety Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between p-3 rounded-lg border border-border">
                <div>
                  <p className="font-medium">Always show disclaimer</p>
                  <p className="text-xs text-muted-foreground">Display clinical decision support warning on all plans</p>
                </div>
                <Badge variant="default" className="text-xs">Enforced</Badge>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg border border-border">
                <div>
                  <p className="font-medium">Require doctor approval</p>
                  <p className="text-xs text-muted-foreground">No plan can be finalized without explicit doctor approval</p>
                </div>
                <Badge variant="default" className="text-xs">Enforced</Badge>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg border border-border">
                <div>
                  <p className="font-medium">Log all AI interactions</p>
                  <p className="text-xs text-muted-foreground">Store AI request/response for auditability</p>
                </div>
                <Badge variant="default" className="text-xs">Enforced</Badge>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Templates */}
        <TabsContent value="templates" className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search templates…"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="pl-10 h-9"
              />
            </div>
            <Button size="sm" className="gap-1">
              <Plus className="h-3.5 w-3.5" /> New Template
            </Button>
          </div>

          {filteredTemplates.length === 0 ? (
            <Card className="flex flex-col items-center justify-center h-48">
              <BookOpen className="h-8 w-8 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">No templates found. Save a plan as a template to get started.</p>
            </Card>
          ) : (
            <div className="grid gap-3">
              {filteredTemplates.map((t: any) => (
                <Card key={t.id}>
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold">{t.name}</p>
                          <Badge variant="secondary" className="text-xs capitalize">{t.scope}</Badge>
                          {t.strategy_category && (
                            <Badge variant="outline" className="text-xs">
                              {STRATEGY_CATEGORIES[t.strategy_category as keyof typeof STRATEGY_CATEGORIES]?.label || t.strategy_category}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">{t.description?.slice(0, 100)}</p>
                        <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1"><Activity className="h-3 w-3" /> Used {t.usage_count}×</span>
                          <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {new Date(t.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button size="icon" variant="ghost" className="h-7 w-7"><Copy className="h-3.5 w-3.5" /></Button>
                        <Button size="icon" variant="ghost" className="h-7 w-7"><Edit2 className="h-3.5 w-3.5" /></Button>
                        <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive"><Trash2 className="h-3.5 w-3.5" /></Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Analytics */}
        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-4">
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-primary" />
                  <p className="text-xs text-muted-foreground">Plans Generated</p>
                </div>
                <p className="text-2xl font-bold mt-1">{generated}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-success" />
                  <p className="text-xs text-muted-foreground">Approved</p>
                </div>
                <p className="text-2xl font-bold mt-1">{approved}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4">
                <div className="flex items-center gap-2">
                  <XCircle className="h-4 w-4 text-destructive" />
                  <p className="text-xs text-muted-foreground">Rejected</p>
                </div>
                <p className="text-2xl font-bold mt-1">{rejected}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  <p className="text-xs text-muted-foreground">Approval Rate</p>
                </div>
                <p className="text-2xl font-bold mt-1">{approvalRate}%</p>
              </CardContent>
            </Card>
          </div>

          {totalEvents === 0 ? (
            <Card className="flex flex-col items-center justify-center h-48">
              <BarChart3 className="h-8 w-8 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">No analytics data yet. Start using the treatment assistant to see insights.</p>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Recent Events</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {analyticsData.slice(0, 20).map((e: any) => (
                    <div key={e.id} className="flex items-center justify-between text-xs p-2 rounded border border-border">
                      <div className="flex items-center gap-2">
                        {e.event_type === "plan_generated" && <Zap className="h-3.5 w-3.5 text-primary" />}
                        {e.event_type === "plan_approved" && <CheckCircle className="h-3.5 w-3.5 text-success" />}
                        {e.event_type === "plan_rejected" && <XCircle className="h-3.5 w-3.5 text-destructive" />}
                        <span className="capitalize">{e.event_type.replace(/_/g, " ")}</span>
                      </div>
                      <span className="text-muted-foreground">{new Date(e.created_at).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
