import { useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { PlatformProvider } from './context/PlatformContext';
import { AnnouncementsPage } from './pages/AnnouncementsPage';
import { ClubEbDashboard } from './pages/ClubEbDashboard';
import { ClubPresidentDashboard } from './pages/ClubPresidentDashboard';
import { ClubsPage } from './pages/ClubsPage';
import { ClubWorkspacePage } from './pages/ClubWorkspacePage';
import { EventsPage } from './pages/EventsPage';
import { InductionsPage } from './pages/InductionsPage';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { SacAdminDashboard } from './pages/SacAdminDashboard';
import { StudentDashboard } from './pages/StudentDashboard';
import { SuperAdminDashboard } from './pages/SuperAdminDashboard';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <PlatformProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            {/* Public Routes (No Login Required) */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/clubs" element={<ClubsPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/inductions" element={<InductionsPage />} />
            <Route path="/announcements" element={<AnnouncementsPage />} />
            <Route path="/login" element={<LoginPage />} />

            {/* Authenticated & Role-Scoped Routes */}
            <Route path="/dashboard/student" element={<StudentDashboard />} />
            <Route path="/workspace/:clubId" element={<ClubWorkspacePage />} />
            <Route path="/dashboard/eb" element={<ClubEbDashboard />} />
            <Route path="/dashboard/eb/:clubId" element={<ClubEbDashboard />} />
            <Route path="/dashboard/president" element={<ClubPresidentDashboard />} />
            <Route path="/dashboard/president/:clubId" element={<ClubPresidentDashboard />} />
            <Route path="/dashboard/sac" element={<SacAdminDashboard />} />
            <Route path="/dashboard/super-admin" element={<SuperAdminDashboard />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </PlatformProvider>
    </MotionConfig>
  );
}

export default App;
