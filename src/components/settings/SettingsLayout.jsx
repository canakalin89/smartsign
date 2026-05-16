import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Settings, Users, Megaphone, Image, Cake, Clock, Monitor, GraduationCap, Puzzle, Play, DatabaseBackup, CalendarDays } from 'lucide-react';

const navItems = [
  { path: '/settings', label: 'Genel Ayarlar', icon: Settings, exact: true },
  { path: '/settings/duty', label: 'Nöbet Programı', icon: Users },
  { path: '/settings/announcements', label: 'Duyurular', icon: Megaphone },
  { path: '/settings/slides', label: 'Slayt Alanı', icon: Image },
  { path: '/settings/youtube', label: 'YouTube', icon: Play },
  { path: '/settings/custom-modules', label: 'Özel Modüller', icon: Puzzle },
  { path: '/settings/birthdays', label: 'Doğum Günleri', icon: Cake },
  { path: '/settings/lesson-times', label: 'Ders Saatleri', icon: Clock },
  { path: '/settings/schedules', label: 'Ders Programı', icon: CalendarDays },
  { path: '/settings/backup', label: 'Yedekleme', icon: DatabaseBackup },
];

export default function SettingsLayout() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-background">
      {/* Top Nav */}
      <div className="border-b bg-card sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <GraduationCap className="w-7 h-7 text-primary" />
            <h1 className="text-xl font-heading font-bold text-foreground">Dijital Pano Yönetimi</h1>
          </div>
          <Link
            to="/"
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            <Monitor className="w-4 h-4" />
            Panoyu Görüntüle
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 flex gap-6">
        {/* Sidebar */}
        <nav className="w-56 flex-shrink-0">
          <div className="space-y-1 sticky top-20">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = item.exact 
                ? location.pathname === item.path 
                : location.pathname.startsWith(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-md'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
