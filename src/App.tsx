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
import ReportsPage from "./pages/ReportsPage";
import { lazy, Suspense } from "react";
const Visualization3DPage = lazy(() => import("./pages/Visualization3DPage"));
import AIProvidersPage from "./pages/AIProvidersPage";
import ResearchPage from "./pages/ResearchPage";
import AdminPage from "./pages/AdminPage";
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
            <Route path="reports" element={<ReportsPage />} />
            <Route path="3d" element={<Suspense fallback={<div className="p-6">Loading 3D viewer...</div>}><Visualization3DPage /></Suspense>} />
          </Route>

          {/* Research */}
          <Route path="/research" element={<DashboardLayout />}>
            <Route path="datasets" element={<ResearchPage />} />
            <Route path="training" element={<ResearchPage />} />
            <Route path="models" element={<ResearchPage />} />
            <Route path="experiments" element={<ResearchPage />} />
          </Route>

          {/* Admin */}
          <Route path="/admin" element={<DashboardLayout />}>
            <Route index element={<AdminPage />} />
            <Route path="users" element={<AdminPage />} />
            <Route path="providers" element={<AIProvidersPage />} />
            <Route path="analytics" element={<AdminPage />} />
            <Route path="edge-nodes" element={<AdminPage />} />
            <Route path="system" element={<AdminPage />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
