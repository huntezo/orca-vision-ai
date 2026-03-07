import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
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
import AIProvidersPage from "./pages/AIProvidersPage";
import AdminPage from "./pages/AdminPage";
import UsersPage from "./pages/admin/UsersPage";
import AnalyticsPage from "./pages/admin/AnalyticsPage";
import EdgeNodesPage from "./pages/admin/EdgeNodesPage";
import SystemPage from "./pages/admin/SystemPage";
import AIMappingPage from "./pages/admin/AIMappingPage";
import DatasetsPage from "./pages/research/DatasetsPage";
import TrainingPage from "./pages/research/TrainingPage";
import ModelsPage from "./pages/research/ModelsPage";
import ExperimentsPage from "./pages/research/ExperimentsPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* App (Dashboard Layout) */}
          <Route path="/app" element={<DashboardLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="patients" element={<PatientsPage />} />
            <Route path="appointments" element={<AppointmentsPage />} />
            <Route path="viewer" element={<ViewerPage />} />
            <Route path="analysis" element={<AnalysisPage />} />
            <Route path="reports" element={<AdvancedReportsPage />} />
            <Route path="3d" element={<Suspense fallback={<div className="p-6">Loading 3D viewer...</div>}><Visualization3DPage /></Suspense>} />
            {/* Case Workspace */}
            <Route path="cases/:id" element={<CaseWorkspacePage />} />
            <Route path="cases/:id/records" element={<CaseWorkspacePage />} />
            <Route path="cases/:id/timeline" element={<CaseWorkspacePage />} />
            <Route path="cases/:id/occlusogram" element={<CaseWorkspacePage />} />
            <Route path="cases/:id/soft-tissue" element={<CaseWorkspacePage />} />
            <Route path="cases/:id/assessment" element={<CaseWorkspacePage />} />
            <Route path="cases/:id/treatment" element={<CaseWorkspacePage />} />
            <Route path="cases/:id/superimposition" element={<CaseWorkspacePage />} />
            <Route path="cases/:id/timelapse" element={<CaseWorkspacePage />} />
          </Route>

          {/* Research */}
          <Route path="/research" element={<DashboardLayout />}>
            <Route path="datasets" element={<DatasetsPage />} />
            <Route path="training" element={<TrainingPage />} />
            <Route path="models" element={<ModelsPage />} />
            <Route path="experiments" element={<ExperimentsPage />} />
          </Route>

          {/* Admin */}
          <Route path="/admin" element={<DashboardLayout />}>
            <Route index element={<AdminPage />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="providers" element={<AIProvidersPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="edge-nodes" element={<EdgeNodesPage />} />
            <Route path="system" element={<SystemPage />} />
            <Route path="ai-mapping" element={<AIMappingPage />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
