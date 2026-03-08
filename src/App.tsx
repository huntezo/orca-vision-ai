import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { GatedRoute } from "@/components/feature-gate/GatedRoute";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import PatientsPage from "./pages/PatientsPage";
import AppointmentsPage from "./pages/AppointmentsPage";
import ViewerPage from "./pages/ViewerPage";
import AnalysisPage from "./pages/AnalysisPage";
import AdvancedReportsPage from "./pages/AdvancedReportsPage";
import CaseWorkspacePage from "./pages/CaseWorkspacePage";
import { lazy, Suspense } from "react";
const Visualization3DPage = lazy(() => import("./pages/Visualization3DPage"));
const SimulationWorkspacePage = lazy(() => import("./pages/SimulationWorkspacePage"));
const TreatmentAssistantPage = lazy(() => import("./pages/TreatmentAssistantPage"));
const TreatmentAssistantAdminPage = lazy(() => import("./pages/admin/TreatmentAssistantAdminPage"));
const SuperAdminLayout = lazy(() => import("./pages/super-admin/SuperAdminLayout"));
const SuperAdminDashboard = lazy(() => import("./pages/super-admin/SuperAdminDashboard"));
const TenantsPage = lazy(() => import("./pages/super-admin/TenantsPage"));
const PlansPage = lazy(() => import("./pages/super-admin/PlansPage"));
const UsageAnalyticsPage = lazy(() => import("./pages/super-admin/UsageAnalyticsPage"));
import AIProvidersPage from "./pages/AIProvidersPage";
import AdminPage from "./pages/AdminPage";
import UsersPage from "./pages/admin/UsersPage";
import AnalyticsPage from "./pages/admin/AnalyticsPage";
import EdgeNodesPage from "./pages/admin/EdgeNodesPage";
import SystemPage from "./pages/admin/SystemPage";
import AIMappingPage from "./pages/admin/AIMappingPage";
import ClinicSettingsPage from "./pages/admin/ClinicSettingsPage";
import SimulationSettingsPage from "./pages/admin/SimulationSettingsPage";
import DatasetsPage from "./pages/research/DatasetsPage";
import TrainingPage from "./pages/research/TrainingPage";
import ModelsPage from "./pages/research/ModelsPage";
import ExperimentsPage from "./pages/research/ExperimentsPage";
// Validation
import ValidationDatasetsPage from "./pages/validation/ValidationDatasetsPage";
import ValidationEvaluationsPage from "./pages/validation/ValidationEvaluationsPage";
import ValidationFailuresPage from "./pages/validation/ValidationFailuresPage";
// Regulatory
import RegulatoryEvidencePage from "./pages/regulatory/RegulatoryEvidencePage";
import RegulatoryClaimsPage from "./pages/regulatory/RegulatoryClaimsPage";
import RegulatoryRiskPage from "./pages/regulatory/RegulatoryRiskPage";
import ChangeControlPage from "./pages/regulatory/ChangeControlPage";
import PostMarketPage from "./pages/regulatory/PostMarketPage";
const DemoTreatmentAssistantPage = lazy(() => import("./pages/DemoTreatmentAssistantPage"));
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <LanguageProvider>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Public */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/demo/treatment-assistant" element={<Suspense fallback={<div className="p-6">Loading demo…</div>}><DemoTreatmentAssistantPage /></Suspense>} />

            {/* App (Dashboard Layout) — Protected */}
            <Route path="/app" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
              <Route index element={<DashboardPage />} />
              <Route path="patients" element={<PatientsPage />} />
              <Route path="appointments" element={<AppointmentsPage />} />
              <Route path="viewer" element={<ViewerPage />} />
              <Route path="analysis" element={<GatedRoute feature="ai_features"><AnalysisPage /></GatedRoute>} />
              <Route path="reports" element={<AdvancedReportsPage />} />
              <Route path="3d" element={<Suspense fallback={<div className="p-6">Loading 3D viewer...</div>}><GatedRoute feature="simulation_3d"><Visualization3DPage /></GatedRoute></Suspense>} />
              <Route path="cases/:id" element={<CaseWorkspacePage />} />
              <Route path="cases/:id/records" element={<CaseWorkspacePage />} />
              <Route path="cases/:id/timeline" element={<CaseWorkspacePage />} />
              <Route path="cases/:id/occlusogram" element={<CaseWorkspacePage />} />
              <Route path="cases/:id/soft-tissue" element={<CaseWorkspacePage />} />
              <Route path="cases/:id/assessment" element={<CaseWorkspacePage />} />
              <Route path="cases/:id/treatment" element={<CaseWorkspacePage />} />
              <Route path="cases/:id/superimposition" element={<CaseWorkspacePage />} />
              <Route path="cases/:id/timelapse" element={<CaseWorkspacePage />} />
              <Route path="cases/:id/simulation-3d" element={<Suspense fallback={<div className="p-6">Loading simulation…</div>}><GatedRoute feature="simulation_3d"><SimulationWorkspacePage /></GatedRoute></Suspense>} />
              <Route path="cases/:id/simulation-3d/scenarios" element={<Suspense fallback={<div className="p-6">Loading simulation…</div>}><GatedRoute feature="simulation_3d"><SimulationWorkspacePage /></GatedRoute></Suspense>} />
              <Route path="cases/:id/treatment-assistant" element={<Suspense fallback={<div className="p-6">Loading treatment assistant…</div>}><GatedRoute feature="ai_features"><TreatmentAssistantPage /></GatedRoute></Suspense>} />
              <Route path="cases/:id/treatment-assistant/scenarios" element={<Suspense fallback={<div className="p-6">Loading…</div>}><GatedRoute feature="ai_features"><TreatmentAssistantPage /></GatedRoute></Suspense>} />
              <Route path="cases/:id/treatment-assistant/compare" element={<Suspense fallback={<div className="p-6">Loading…</div>}><GatedRoute feature="ai_features"><TreatmentAssistantPage /></GatedRoute></Suspense>} />
              <Route path="cases/:id/treatment-assistant/report" element={<Suspense fallback={<div className="p-6">Loading…</div>}><GatedRoute feature="ai_features"><TreatmentAssistantPage /></GatedRoute></Suspense>} />
            </Route>

            {/* Research — Protected */}
            <Route path="/research" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
              <Route path="datasets" element={<GatedRoute feature="research_validation"><DatasetsPage /></GatedRoute>} />
              <Route path="training" element={<GatedRoute feature="research_validation"><TrainingPage /></GatedRoute>} />
              <Route path="models" element={<GatedRoute feature="research_validation"><ModelsPage /></GatedRoute>} />
              <Route path="experiments" element={<GatedRoute feature="research_validation"><ExperimentsPage /></GatedRoute>} />
            </Route>

            {/* Validation — Protected */}
            <Route path="/validation" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
              <Route path="datasets" element={<GatedRoute feature="research_validation"><ValidationDatasetsPage /></GatedRoute>} />
              <Route path="evaluations" element={<GatedRoute feature="research_validation"><ValidationEvaluationsPage /></GatedRoute>} />
              <Route path="failures" element={<GatedRoute feature="research_validation"><ValidationFailuresPage /></GatedRoute>} />
            </Route>

            {/* Regulatory — Protected */}
            <Route path="/regulatory" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
              <Route path="evidence" element={<RegulatoryEvidencePage />} />
              <Route path="claims" element={<RegulatoryClaimsPage />} />
              <Route path="risk" element={<RegulatoryRiskPage />} />
              <Route path="change-control" element={<ChangeControlPage />} />
              <Route path="post-market" element={<PostMarketPage />} />
            </Route>

            {/* Admin — Protected */}
            <Route path="/admin" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
              <Route index element={<AdminPage />} />
              <Route path="users" element={<UsersPage />} />
              <Route path="providers" element={<AIProvidersPage />} />
              <Route path="analytics" element={<AnalyticsPage />} />
              <Route path="edge-nodes" element={<EdgeNodesPage />} />
              <Route path="system" element={<SystemPage />} />
              <Route path="ai-mapping" element={<AIMappingPage />} />
              <Route path="clinic" element={<ClinicSettingsPage />} />
              <Route path="simulation-settings" element={<SimulationSettingsPage />} />
              <Route path="treatment-assistant" element={<Suspense fallback={<div className="p-6">Loading…</div>}><TreatmentAssistantAdminPage /></Suspense>} />
              <Route path="treatment-rules" element={<Suspense fallback={<div className="p-6">Loading…</div>}><TreatmentAssistantAdminPage /></Suspense>} />
              <Route path="treatment-templates" element={<Suspense fallback={<div className="p-6">Loading…</div>}><TreatmentAssistantAdminPage /></Suspense>} />
            </Route>

            {/* Super Admin — Protected */}
            <Route path="/super-admin" element={<ProtectedRoute><Suspense fallback={<div className="p-6">Loading...</div>}><SuperAdminLayout /></Suspense></ProtectedRoute>}>
              <Route index element={<Suspense fallback={<div className="p-6">Loading...</div>}><SuperAdminDashboard /></Suspense>} />
              <Route path="tenants" element={<Suspense fallback={<div className="p-6">Loading...</div>}><TenantsPage /></Suspense>} />
              <Route path="plans" element={<Suspense fallback={<div className="p-6">Loading...</div>}><PlansPage /></Suspense>} />
              <Route path="analytics" element={<Suspense fallback={<div className="p-6">Loading...</div>}><UsageAnalyticsPage /></Suspense>} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
    </LanguageProvider>
  </QueryClientProvider>
);

export default App;
