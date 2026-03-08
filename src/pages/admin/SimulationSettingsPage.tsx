import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import {
  Box, Server, Brain, Ruler, Shield, Play, CheckCircle2, AlertCircle,
  Settings2, Sparkles
} from "lucide-react";

export default function SimulationSettingsPage() {
  const [provider, setProvider] = useState("local");
  const [predictionMode, setPredictionMode] = useState("rule-based");
  const [aiEndpoint, setAiEndpoint] = useState("");
  const [softTissueProfile, setSoftTissueProfile] = useState("standard");
  const [testStatus, setTestStatus] = useState<"idle" | "testing" | "success" | "error">("idle");
  const [testResponse, setTestResponse] = useState("");

  // Movement limits
  const [maxSkeletalMm, setMaxSkeletalMm] = useState(12);
  const [maxDentalDeg, setMaxDentalDeg] = useState(20);
  const [maxSoftTissueMm, setMaxSoftTissueMm] = useState(10);

  const testProvider = () => {
    setTestStatus("testing");
    setTimeout(() => {
      if (provider === "local") {
        setTestStatus("success");
        setTestResponse(JSON.stringify({
          provider: "local-rule-engine",
          version: "1.2.0",
          capabilities: ["skeletal", "dental", "soft-tissue"],
          latency_ms: 45,
        }, null, 2));
      } else {
        setTestStatus(aiEndpoint ? "success" : "error");
        setTestResponse(aiEndpoint
          ? JSON.stringify({ status: "connected", model: "ortho-sim-v3", latency_ms: 320 }, null, 2)
          : "Error: No endpoint configured"
        );
      }
      toast({ title: testStatus === "error" ? "Connection failed" : "Provider connected" });
    }, 1500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Box className="h-6 w-6 text-primary" />
          Simulation Settings
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Configure 3D treatment simulation providers, models, and default parameters
        </p>
      </div>

      <Tabs defaultValue="provider" className="space-y-4">
        <TabsList>
          <TabsTrigger value="provider" className="gap-1.5"><Server className="h-3.5 w-3.5" /> Provider</TabsTrigger>
          <TabsTrigger value="limits" className="gap-1.5"><Ruler className="h-3.5 w-3.5" /> Limits</TabsTrigger>
          <TabsTrigger value="profiles" className="gap-1.5"><Sparkles className="h-3.5 w-3.5" /> Profiles</TabsTrigger>
          <TabsTrigger value="test" className="gap-1.5"><Play className="h-3.5 w-3.5" /> Test</TabsTrigger>
        </TabsList>

        <TabsContent value="provider" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Simulation Provider</CardTitle>
              <CardDescription>Choose how treatment predictions are generated</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Provider</Label>
                <Select value={provider} onValueChange={setProvider}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="local">Local Rule Engine</SelectItem>
                    <SelectItem value="ai-cloud">AI Cloud Prediction</SelectItem>
                    <SelectItem value="edge-node">Edge Inference Node</SelectItem>
                    <SelectItem value="hybrid">Hybrid (Rules + AI)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Prediction Mode</Label>
                <Select value={predictionMode} onValueChange={setPredictionMode}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="rule-based">Rule-Based Simulation</SelectItem>
                    <SelectItem value="ai-prediction">AI Prediction</SelectItem>
                    <SelectItem value="hybrid">Hybrid Mode</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {(provider === "ai-cloud" || provider === "edge-node" || provider === "hybrid") && (
                <div className="space-y-2">
                  <Label>AI Endpoint URL</Label>
                  <Input
                    value={aiEndpoint}
                    onChange={(e) => setAiEndpoint(e.target.value)}
                    placeholder="https://api.example.com/v1/simulate"
                  />
                  <p className="text-[10px] text-muted-foreground">
                    The simulation API endpoint that accepts case data and returns predicted outcomes
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <div className="space-y-0.5">
                  <Label>Auto-apply soft tissue response</Label>
                  <p className="text-[10px] text-muted-foreground">
                    Automatically calculate soft tissue changes from skeletal movements
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="limits" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Default Movement Limits</CardTitle>
              <CardDescription>Set safe maximum movement values for simulation controls</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Max Skeletal Movement</Label>
                  <span className="text-sm font-medium">{maxSkeletalMm} mm</span>
                </div>
                <Slider value={[maxSkeletalMm]} onValueChange={([v]) => setMaxSkeletalMm(v)} min={4} max={20} step={1} />
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Max Dental Angulation</Label>
                  <span className="text-sm font-medium">{maxDentalDeg}°</span>
                </div>
                <Slider value={[maxDentalDeg]} onValueChange={([v]) => setMaxDentalDeg(v)} min={5} max={30} step={1} />
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Max Soft Tissue Projection</Label>
                  <span className="text-sm font-medium">{maxSoftTissueMm} mm</span>
                </div>
                <Slider value={[maxSoftTissueMm]} onValueChange={([v]) => setMaxSoftTissueMm(v)} min={3} max={15} step={1} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="profiles" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Soft Tissue Response Profile</CardTitle>
              <CardDescription>Define how soft tissue responds to skeletal and dental changes</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Profile</Label>
                <Select value={softTissueProfile} onValueChange={setSoftTissueProfile}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="standard">Standard Response (Holdaway)</SelectItem>
                    <SelectItem value="conservative">Conservative Estimate</SelectItem>
                    <SelectItem value="aggressive">Aggressive Response</SelectItem>
                    <SelectItem value="custom">Custom Ratios</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="rounded-lg border border-border p-3 space-y-2 text-xs">
                <p className="font-medium text-foreground">Response Ratios</p>
                <div className="grid grid-cols-2 gap-2 text-muted-foreground">
                  <div>Upper lip / Max incisor: <span className="text-foreground font-medium">0.33</span></div>
                  <div>Lower lip / Mand incisor: <span className="text-foreground font-medium">0.67</span></div>
                  <div>Chin / Pogonion: <span className="text-foreground font-medium">1.0</span></div>
                  <div>Nasal tip / Maxilla: <span className="text-foreground font-medium">0.25</span></div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="test" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Test Simulation Provider</CardTitle>
              <CardDescription>Verify connection to the configured simulation endpoint</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button onClick={testProvider} disabled={testStatus === "testing"} className="w-full">
                {testStatus === "testing" ? (
                  <><div className="h-3.5 w-3.5 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin mr-2" /> Testing…</>
                ) : (
                  <><Play className="h-3.5 w-3.5 mr-2" /> Test Provider Connection</>
                )}
              </Button>

              {testStatus !== "idle" && testStatus !== "testing" && (
                <div className={`flex items-center gap-2 rounded-lg border p-3 ${testStatus === "success" ? "border-green-500/30 bg-green-500/5" : "border-destructive/30 bg-destructive/5"}`}>
                  {testStatus === "success" ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-destructive shrink-0" />
                  )}
                  <span className="text-xs font-medium">
                    {testStatus === "success" ? "Provider connected successfully" : "Connection failed"}
                  </span>
                </div>
              )}

              {testResponse && (
                <div className="space-y-1.5">
                  <Label>Response JSON</Label>
                  <Textarea
                    value={testResponse}
                    readOnly
                    className="font-mono text-[10px] min-h-[120px] bg-muted/30"
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
