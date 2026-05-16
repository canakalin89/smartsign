import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider } from '@/lib/AuthContext';

import Display from './pages/Display';
import SettingsLayout from './components/settings/SettingsLayout';
import GeneralSettings from './pages/settings/GeneralSettings';
import DutySettings from './pages/settings/DutySettings';
import AnnouncementSettings from './pages/settings/AnnouncementSettings';
import SlideSettings from './pages/settings/SlideSettings';
import BirthdaySettings from './pages/settings/BirthdaySettings';
import LessonTimeSettings from './pages/settings/LessonTimeSettings';
import ScheduleSettings from './pages/settings/ScheduleSettings';
import CustomModuleSettings from './pages/settings/CustomModuleSettings';
import YouTubeSettings from './pages/settings/YouTubeSettings';
import BackupSettings from './pages/settings/BackupSettings';

const AuthenticatedApp = () => {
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
        <Route path="schedules" element={<ScheduleSettings />} />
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
