import { Suspense, lazy } from 'react';
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider } from '@/lib/AuthContext';
import ErrorBoundary from '@/components/ErrorBoundary';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import PwaUpdatePrompt from '@/components/PwaUpdatePrompt';
import LanSession from '@/components/LanSession';
import { IS_LAN } from '@/lib/lanClient';

import Display from './pages/Display';
import SettingsLayout from './components/settings/SettingsLayout';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const SchoolNetworkPage = lazy(() => import('./pages/SchoolNetworkPage'));
const NetworkSettings = lazy(() => import('./pages/settings/NetworkSettings'));

// Settings sayfaları lazy yükleniyor — pano sahnesi açılırken bunlar bundle'a girmesin
const GeneralSettings = lazy(() => import('./pages/settings/GeneralSettings'));
const DutySettings = lazy(() => import('./pages/settings/DutySettings'));
const AnnouncementSettings = lazy(() => import('./pages/settings/AnnouncementSettings'));
const SlideSettings = lazy(() => import('./pages/settings/SlideSettings'));
const BirthdaySettings = lazy(() => import('./pages/settings/BirthdaySettings'));
const LessonTimeSettings = lazy(() => import('./pages/settings/LessonTimeSettings'));
const CustomModuleSettings = lazy(() => import('./pages/settings/CustomModuleSettings'));
const YouTubeSettings = lazy(() => import('./pages/settings/YouTubeSettings'));
const BackupSettings = lazy(() => import('./pages/settings/BackupSettings'));
const HealthSettings = lazy(() => import('./pages/settings/HealthSettings'));
const AboutSettings = lazy(() => import('./pages/settings/AboutSettings'));

const SettingsFallback = () => (
  <div className="flex justify-center py-12">
    <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
  </div>
);

const AuthenticatedApp = () => {
  return (
    <Routes>
      <Route path="/" element={<Suspense fallback={<SettingsFallback />}><LandingPage /></Suspense>} />
      <Route path="/gizlilik" element={<Suspense fallback={<SettingsFallback />}><PrivacyPolicy /></Suspense>} />
      <Route path="/okul-agi" element={<Suspense fallback={<SettingsFallback />}><SchoolNetworkPage /></Suspense>} />
      <Route path="/display" element={<Display />} />
      <Route path="/settings" element={<SettingsLayout />}>
        <Route index element={<Suspense fallback={<SettingsFallback />}><GeneralSettings /></Suspense>} />
        <Route path="duty" element={<Suspense fallback={<SettingsFallback />}><DutySettings /></Suspense>} />
        <Route path="announcements" element={<Suspense fallback={<SettingsFallback />}><AnnouncementSettings /></Suspense>} />
        <Route path="slides" element={<Suspense fallback={<SettingsFallback />}><SlideSettings /></Suspense>} />
        <Route path="birthdays" element={<Suspense fallback={<SettingsFallback />}><BirthdaySettings /></Suspense>} />
        <Route path="lesson-times" element={<Suspense fallback={<SettingsFallback />}><LessonTimeSettings /></Suspense>} />
        <Route path="custom-modules" element={<Suspense fallback={<SettingsFallback />}><CustomModuleSettings /></Suspense>} />
        <Route path="youtube" element={<Suspense fallback={<SettingsFallback />}><YouTubeSettings /></Suspense>} />
        <Route path="backup" element={<Suspense fallback={<SettingsFallback />}><BackupSettings /></Suspense>} />
        <Route path="health" element={<Suspense fallback={<SettingsFallback />}><HealthSettings /></Suspense>} />
        <Route path="about" element={<Suspense fallback={<SettingsFallback />}><AboutSettings /></Suspense>} />
        {IS_LAN && <Route path="network" element={<Suspense fallback={<SettingsFallback />}><NetworkSettings /></Suspense>} />}
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <QueryClientProvider client={queryClientInstance}>
          <Router>
            {IS_LAN ? <LanSession><AuthenticatedApp /></LanSession> : <AuthenticatedApp />}
          </Router>
          <Toaster />
          {!IS_LAN && <><PwaUpdatePrompt /><Analytics /><SpeedInsights /></>}
        </QueryClientProvider>
      </AuthProvider>
    </ErrorBoundary>
  )
}

export default App;
