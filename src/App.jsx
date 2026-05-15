import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';

import Display from './pages/Display';
import SettingsLayout from './components/settings/SettingsLayout';
import GeneralSettings from './pages/settings/GeneralSettings';
import DutySettings from './pages/settings/DutySettings';
import AnnouncementSettings from './pages/settings/AnnouncementSettings';
import SlideSettings from './pages/settings/SlideSettings';
import BirthdaySettings from './pages/settings/BirthdaySettings';
import LessonTimeSettings from './pages/settings/LessonTimeSettings';
import CustomModuleSettings from './pages/settings/CustomModuleSettings';
import YouTubeSettings from './pages/settings/YouTubeSettings';
import BackupSettings from './pages/settings/BackupSettings';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      navigateToLogin();
      return null;
    }
  }

  return (
    <Routes>
      <Route path="/" element={<Display />} />
      <Route path="/settings" element={<SettingsLayout />}>
        <Route index element={<GeneralSettings />} />
        <Route path="duty" element={<DutySettings />} />
        <Route path="announcements" element={<AnnouncementSettings />} />
        <Route path="slides" element={<SlideSettings />} />
        <Route path="birthdays" element={<BirthdaySettings />} />
        <Route path="lesson-times" element={<LessonTimeSettings />} />
        <Route path="custom-modules" element={<CustomModuleSettings />} />
        <Route path="youtube" element={<YouTubeSettings />} />
        <Route path="backup" element={<BackupSettings />} />
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App;
