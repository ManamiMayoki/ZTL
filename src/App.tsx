import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MeridianProvider } from '@/store/MeridianContext';
import { AppShell } from '@/components/layout/AppShell';
import { LandingPage } from '@/pages/LandingPage';
import { WorkspaceOverviewPage } from '@/pages/WorkspaceOverviewPage';
import { SkillsGraphPage } from '@/pages/SkillsGraphPage';
import { GapAnalysisPage } from '@/pages/GapAnalysisPage';
import { PlannerPage } from '@/pages/PlannerPage';
import { TrainingMatcherPage } from '@/pages/TrainingMatcherPage';
import { HiringBriefPage } from '@/pages/HiringBriefPage';
import { PathwaysPage } from '@/pages/PathwaysPage';
import { CopilotPage } from '@/pages/CopilotPage';
import { FeaturesPage } from '@/pages/FeaturesPage';
import { DemoUserPage } from '@/pages/DemoUserPage';
import { DemoAdminPage } from '@/pages/DemoAdminPage';
import { AdminPage } from '@/pages/AdminPage';
import { DataExplorerPage } from '@/pages/DataExplorerPage';
import { SecurityPage } from '@/pages/SecurityPage';
import { ArchitecturePage } from '@/pages/ArchitecturePage';
import { PresentationPage } from '@/pages/PresentationPage';
import { PitchDeckPage } from '@/pages/PitchDeckPage';
import { AuditPage } from '@/pages/AuditPage';
import { DocsPage } from '@/pages/DocsPage';
import { PromptPage } from '@/pages/PromptPage';
import { LaunchPage } from '@/pages/LaunchPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <MeridianProvider>
        <AppShell>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/app" element={<WorkspaceOverviewPage />} />
            <Route path="/app/skills-graph" element={<SkillsGraphPage />} />
            <Route path="/app/gap-analysis" element={<GapAnalysisPage />} />
            <Route path="/app/planner" element={<PlannerPage />} />
            <Route path="/app/training" element={<TrainingMatcherPage />} />
            <Route path="/app/hiring" element={<HiringBriefPage />} />
            <Route path="/app/pathways" element={<PathwaysPage />} />
            <Route path="/app/copilot" element={<CopilotPage />} />
            <Route path="/features" element={<FeaturesPage />} />
            <Route path="/demo-user" element={<DemoUserPage />} />
            <Route path="/demo-admin" element={<DemoAdminPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/data" element={<DataExplorerPage />} />
            <Route path="/security" element={<SecurityPage />} />
            <Route path="/architecture" element={<ArchitecturePage />} />
            <Route path="/presentation" element={<PresentationPage />} />
            <Route path="/pitchdeck" element={<PitchDeckPage />} />
            <Route path="/audit" element={<AuditPage />} />
            <Route path="/docs" element={<DocsPage />} />
            <Route path="/documentation" element={<DocsPage />} />
            <Route path="/prompt" element={<PromptPage />} />
            <Route path="/launch" element={<LaunchPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AppShell>
      </MeridianProvider>
    </BrowserRouter>
  );
};

export default App;
