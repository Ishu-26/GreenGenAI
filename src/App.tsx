import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppProvider } from "./context/AppContext";
import { MainLayout } from "./components/layout/MainLayout";
import { OverviewPage } from "./pages/Overview/OverviewPage";
import { ApplicationsPage } from "./pages/Applications/ApplicationsPage";
import { ApplicationDetailsPage } from "./pages/Applications/ApplicationDetailsPage";
import { ClaimsAssistantPage } from "./pages/ClaimsAssistant/ClaimsAssistantPage";
import { UsageMonitoringPage } from "./pages/UsageMonitoring/UsageMonitoringPage";
import { EnvironmentalImpactPage } from "./pages/EnvironmentalImpact/EnvironmentalImpactPage";
import { LifecycleAssessmentPage } from "./pages/LifecycleAssessment/LifecycleAssessmentPage";
import { ModelComparisonPage } from "./pages/ModelComparison/ModelComparisonPage";
import { RecommendationsPage } from "./pages/Recommendations/RecommendationsPage";
import { ProcessComparisonPage } from "./pages/ProcessComparison/ProcessComparisonPage";
import { SimulatorPage } from "./pages/Simulator/SimulatorPage";
import { ReportsPage } from "./pages/Reports/ReportsPage";
import { OrganizationsPage } from "./pages/Organizations/OrganizationsPage";
import { UsersPage } from "./pages/Users/UsersPage";
import { DataSourcesPage } from "./pages/DataSources/DataSourcesPage";
import { SettingsPage } from "./pages/Settings/SettingsPage";

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <MainLayout>
          <Routes>
            <Route path="/" element={<OverviewPage />} />
            <Route path="/applications" element={<ApplicationsPage />} />
            <Route path="/applications/:applicationId" element={<ApplicationDetailsPage />} />
            <Route path="/claims-assistant" element={<ClaimsAssistantPage />} />
            <Route path="/usage" element={<UsageMonitoringPage />} />
            <Route path="/impact" element={<EnvironmentalImpactPage />} />
            <Route path="/lifecycle" element={<LifecycleAssessmentPage />} />
            <Route path="/models" element={<ModelComparisonPage />} />
            <Route path="/recommendations" element={<RecommendationsPage />} />
            <Route path="/process-comparison" element={<ProcessComparisonPage />} />
            <Route path="/simulator" element={<SimulatorPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/organizations" element={<OrganizationsPage />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/data-sources" element={<DataSourcesPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </MainLayout>
      </AppProvider>
    </BrowserRouter>
  );
}
