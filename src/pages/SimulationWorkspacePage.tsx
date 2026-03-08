import { useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/hooks/use-toast";
import {
  ArrowLeft, Save, Download, ChevronRight, Box, Layers, Settings2,
  BarChart3, Clock, FileText, Sparkles, Stethoscope, ClipboardList
} from "lucide-react";
import { SimulationViewer3D, type StructureConfig, type SimulationParams, type Landmark3D } from "@/components/simulation/SimulationViewer3D";
import { LayerManager } from "@/components/simulation/LayerManager";
import { SimulationControls } from "@/components/simulation/SimulationControls";
import { ComparisonModeSwitch } from "@/components/simulation/ComparisonModeSwitch";
import { MeasurementDeltaTable } from "@/components/simulation/MeasurementDeltaTable";
import { ScenarioManager, type Scenario } from "@/components/simulation/ScenarioManager";
import { TimelineSlider } from "@/components/simulation/TimelineSlider";
import { SimulationToolbar } from "@/components/simulation/SimulationToolbar";
import { DiagnosisSummaryPanel } from "@/components/simulation/DiagnosisSummaryPanel";
import { BaselineEditor } from "@/components/simulation/BaselineEditor";
import { DEFAULT_BASELINE, type CephBaseline } from "@/lib/ceph-simulation-engine";

const DEFAULT_STRUCTURES: StructureConfig[] = [
  { id: "cranial-base", label: "Cranial Base", visible: true, opacity: 0.6, color: "#d4c4a8" },
  { id: "maxilla", label: "Maxilla", visible: true, opacity: 0.8, color: "#e8d4b8" },
  { id: "mandible", label: "Mandible", visible: true, opacity: 0.8, color: "#dcc8a8" },
  { id: "soft-tissue", label: "Soft Tissue", visible: true, opacity: 0.7, color: "#f0c8a0" },
  { id: "airway", label: "Airway", visible: false, opacity: 0.5, color: "#66aaff" },
  { id: "ref-planes", label: "Reference Planes", visible: true, opacity: 0.8, color: "#888888" },
];

const DEFAULT_PARAMS: SimulationParams = {
  maxAdvance: 0, mandAdvance: 0, maxRotation: 0, mandRotation: 0,
  verticalChange: 0, incisorInclination: 0, archExpansion: 0,
  lipProjection: 0, chinProjection: 0,
};

export default function SimulationWorkspacePage() {
  const { id } = useParams<{ id: string }>();
  const [structures, setStructures] = useState<StructureConfig[]>(DEFAULT_STRUCTURES);
  const [baseline, setBaseline] = useState<CephBaseline>({ ...DEFAULT_BASELINE });
  const [params, setParams] = useState<SimulationParams>(DEFAULT_PARAMS);
  const [compareMode, setCompareMode] = useState<"before" | "after" | "overlay" | "split">("after");
  const [showLandmarks, setShowLandmarks] = useState(true);
  const [darkEnv, setDarkEnv] = useState(false);
  const [rightTab, setRightTab] = useState("diagnosis");
  const [selectedLandmark, setSelectedLandmark] = useState<Landmark3D | null>(null);
  const [currentStage, setCurrentStage] = useState(0);

  // Scenarios
  const [scenarios, setScenarios] = useState<Scenario[]>([
    {
      id: "default",
      name: "Plan A — Non-Extraction",
      notes: "Conservative approach with arch expansion",
      params: DEFAULT_PARAMS,
      isActive: true,
      createdAt: new Date().toISOString(),
    },
  ]);
  const [activeScenarioId, setActiveScenarioId] = useState<string>("default");

  // Layer management
  const toggleStructure = useCallback((sId: string) => {
    setStructures(prev => prev.map(s => s.id === sId ? { ...s, visible: !s.visible } : s));
  }, []);

  const changeOpacity = useCallback((sId: string, opacity: number) => {
    setStructures(prev => prev.map(s => s.id === sId ? { ...s, opacity } : s));
  }, []);

  const changeColor = useCallback((sId: string, color: string) => {
    setStructures(prev => prev.map(s => s.id === sId ? { ...s, color } : s));
  }, []);

  const isolateStructure = useCallback((sId: string) => {
    setStructures(prev => {
      const allHidden = prev.every(s => s.id === sId ? s.visible : !s.visible);
      if (allHidden) return prev.map(s => ({ ...s, visible: true }));
      return prev.map(s => ({ ...s, visible: s.id === sId }));
    });
  }, []);

  // Scenario management
  const createScenario = useCallback(() => {
    const newScenario: Scenario = {
      id: `scenario-${Date.now()}`,
      name: `Scenario ${String.fromCharCode(65 + scenarios.length)}`,
      notes: "",
      params: { ...params },
      isActive: false,
      createdAt: new Date().toISOString(),
    };
    setScenarios(prev => [...prev, newScenario]);
    setActiveScenarioId(newScenario.id);
    toast({ title: "Scenario created", description: newScenario.name });
  }, [params, scenarios.length]);

  const duplicateScenario = useCallback((sId: string) => {
    const source = scenarios.find(s => s.id === sId);
    if (!source) return;
    const dup: Scenario = {
      ...source,
      id: `scenario-${Date.now()}`,
      name: `${source.name} (copy)`,
      isActive: false,
      createdAt: new Date().toISOString(),
    };
    setScenarios(prev => [...prev, dup]);
    toast({ title: "Scenario duplicated" });
  }, [scenarios]);

  const deleteScenario = useCallback((sId: string) => {
    setScenarios(prev => prev.filter(s => s.id !== sId));
    if (activeScenarioId === sId && scenarios.length > 1) {
      setActiveScenarioId(scenarios[0].id);
    }
  }, [activeScenarioId, scenarios]);

  const selectScenario = useCallback((sId: string) => {
    setActiveScenarioId(sId);
    const s = scenarios.find(sc => sc.id === sId);
    if (s) setParams(s.params);
  }, [scenarios]);

  const renameScenario = useCallback((sId: string, name: string) => {
    setScenarios(prev => prev.map(s => s.id === sId ? { ...s, name } : s));
  }, []);

  // Apply simulation
  const applySimulation = useCallback(() => {
    setScenarios(prev => prev.map(s => s.id === activeScenarioId ? { ...s, params: { ...params } } : s));
    toast({ title: "Simulation applied", description: "Treatment prediction updated" });
  }, [activeScenarioId, params]);

  // Timeline stage change — interpolate params
  const handleStageChange = useCallback((stage: number) => {
    setCurrentStage(stage);
    const factor = stage / 3;
    const activeScenario = scenarios.find(s => s.id === activeScenarioId);
    if (activeScenario) {
      const sp = activeScenario.params;
      setParams({
        maxAdvance: sp.maxAdvance * factor,
        mandAdvance: sp.mandAdvance * factor,
        maxRotation: sp.maxRotation * factor,
        mandRotation: sp.mandRotation * factor,
        verticalChange: sp.verticalChange * factor,
        incisorInclination: sp.incisorInclination * factor,
        archExpansion: sp.archExpansion * factor,
        lipProjection: sp.lipProjection * factor,
        chinProjection: sp.chinProjection * factor,
      });
    }
  }, [activeScenarioId, scenarios]);

  const showPlanes = structures.find(s => s.id === "ref-planes")?.visible ?? true;

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-4 py-2 bg-card shrink-0">
        <div className="flex items-center gap-3">
          <Link to={`/app/cases/${id}`}>
            <Button variant="ghost" size="sm" className="h-7 px-2 text-xs">
              <ArrowLeft className="h-3.5 w-3.5 mr-1" /> Case
            </Button>
          </Link>
          <div className="h-4 w-px bg-border" />
          <div className="flex items-center gap-1.5">
            <Box className="h-4 w-4 text-primary" />
            <h1 className="text-sm font-semibold text-foreground">3D Treatment Simulation</h1>
          </div>
          <span className="text-[10px] font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
            {id}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <ComparisonModeSwitch mode={compareMode} onChange={setCompareMode} />
          <Button size="sm" variant="outline" className="h-7 text-xs">
            <Save className="h-3 w-3 mr-1" /> Save
          </Button>
          <Button size="sm" variant="outline" className="h-7 text-xs">
            <Download className="h-3 w-3 mr-1" /> Export
          </Button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden">
        {/* 3D Viewer - main area */}
        <div className="flex-1 flex flex-col relative">
          <div className="flex-1 p-2">
            <SimulationViewer3D
              structures={structures}
              params={params}
              compareMode={compareMode}
              showLandmarks={showLandmarks}
              darkEnv={darkEnv}
              onLandmarkClick={setSelectedLandmark}
            />
          </div>

          {/* Bottom toolbar */}
          <div className="flex items-center justify-between px-3 py-2 border-t border-border bg-card shrink-0">
            <SimulationToolbar
              showLandmarks={showLandmarks}
              onToggleLandmarks={() => setShowLandmarks(!showLandmarks)}
              showPlanes={showPlanes}
              onTogglePlanes={() => toggleStructure("ref-planes")}
              darkEnv={darkEnv}
              onToggleDarkEnv={() => setDarkEnv(!darkEnv)}
              onExportPDF={() => toast({ title: "Export", description: "Generating PDF report…" })}
              onSnapshot={() => toast({ title: "Snapshot saved" })}
            />
            <div className="flex-1 max-w-md mx-4">
              <TimelineSlider
                currentStage={currentStage}
                onStageChange={handleStageChange}
                onSnapshot={() => toast({ title: "Snapshot saved" })}
              />
            </div>
            <div className="flex items-center gap-2">
              {selectedLandmark && (
                <div className="text-[10px] text-muted-foreground bg-muted rounded-md px-2 py-1">
                  <span className="font-medium text-foreground">{selectedLandmark.name}</span>
                  {" — "}
                  ({selectedLandmark.position.map(v => v.toFixed(1)).join(", ")})
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Panel */}
        <div className="w-[340px] border-l border-border bg-card shrink-0 flex flex-col overflow-hidden">
          <Tabs value={rightTab} onValueChange={setRightTab} className="flex flex-col flex-1 overflow-hidden">
            <TabsList className="w-full shrink-0 h-9 rounded-none border-b border-border grid grid-cols-6 bg-transparent">
              <TabsTrigger value="baseline" className="text-[10px] gap-1 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary">
                <ClipboardList className="h-3 w-3" /> Ceph
              </TabsTrigger>
              <TabsTrigger value="diagnosis" className="text-[10px] gap-1 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary">
                <Stethoscope className="h-3 w-3" /> Dx
              </TabsTrigger>
              <TabsTrigger value="controls" className="text-[10px] gap-1 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary">
                <Settings2 className="h-3 w-3" /> Controls
              </TabsTrigger>
              <TabsTrigger value="layers" className="text-[10px] gap-1 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary">
                <Layers className="h-3 w-3" /> Layers
              </TabsTrigger>
              <TabsTrigger value="measures" className="text-[10px] gap-1 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary">
                <BarChart3 className="h-3 w-3" /> Data
              </TabsTrigger>
              <TabsTrigger value="scenarios" className="text-[10px] gap-1 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary">
                <Sparkles className="h-3 w-3" /> Plans
              </TabsTrigger>
            </TabsList>

            <ScrollArea className="flex-1">
              <div className="p-3">
                <TabsContent value="baseline" className="mt-0">
                  <BaselineEditor
                    baseline={baseline}
                    onChange={(b) => {
                      setBaseline(b);
                      setParams(DEFAULT_PARAMS);
                    }}
                  />
                </TabsContent>

                <TabsContent value="diagnosis" className="mt-0">
                  <DiagnosisSummaryPanel
                    baseline={baseline}
                    onApplySuggestions={(suggested) => {
                      setParams(suggested);
                      setRightTab("controls");
                      toast({ title: "Treatment plan applied", description: "Review and fine-tune the simulation controls" });
                    }}
                  />
                </TabsContent>

                <TabsContent value="controls" className="mt-0">
                  <SimulationControls
                    params={params}
                    onChange={setParams}
                    onReset={() => setParams(DEFAULT_PARAMS)}
                    onApply={applySimulation}
                  />
                </TabsContent>

                <TabsContent value="layers" className="mt-0">
                  <LayerManager
                    structures={structures}
                    onToggle={toggleStructure}
                    onOpacityChange={changeOpacity}
                    onColorChange={changeColor}
                    onIsolate={isolateStructure}
                  />
                </TabsContent>

                <TabsContent value="measures" className="mt-0">
                  <MeasurementDeltaTable params={params} baseline={DEFAULT_BASELINE} />
                </TabsContent>

                <TabsContent value="scenarios" className="mt-0">
                  <ScenarioManager
                    scenarios={scenarios}
                    activeId={activeScenarioId}
                    onSelect={selectScenario}
                    onCreate={createScenario}
                    onDuplicate={duplicateScenario}
                    onDelete={deleteScenario}
                    onRename={renameScenario}
                    onExport={() => toast({ title: "Exporting scenario…" })}
                  />
                </TabsContent>
              </div>
            </ScrollArea>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
