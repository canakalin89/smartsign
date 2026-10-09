import React, { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Settings, Users, Megaphone, Image, Cake, Clock, Monitor, Puzzle, Play, DatabaseBackup, Activity, Info, Menu, X } from 'lucide-react';
import { IS_LAN } from '@/lib/lanClient';

const NAV_GROUPS = [
  {
    label: 'Pano Görünümü',
    items: [{ path: '/settings', label: 'Genel ve Görünüm', icon: Settings, exact: true }],
  },
  {
    label: 'İçerik Yönetimi',
    items: [
      { path: '/settings/announcements', label: 'Duyurular', icon: Megaphone },
      { path: '/settings/slides', label: 'Slayt Alanı', icon: Image },
      { path: '/settings/youtube', label: 'YouTube Widgetı', icon: Play },
      { path: '/settings/custom-modules', label: 'Özel Modüller', icon: Puzzle },
    ],
  },
  {
    label: 'Okul Bilgileri',
    items: [
      { path: '/settings/duty', label: 'Nöbet Programı', icon: Users },
      { path: '/settings/birthdays', label: 'Doğum Günleri', icon: Cake },
      { path: '/settings/lesson-times', label: 'Ders Saatleri', icon: Clock },
    ],
  },
  {
    label: 'Sistem',
    items: [
      { path: '/settings/health', label: 'Pano Sağlığı', icon: Activity },
      ...(IS_LAN ? [{ path: '/settings/network', label: 'Okul Ağı', icon: Monitor }] : []),
      { path: '/settings/backup', label: 'Yedekleme', icon: DatabaseBackup },
      { path: '/settings/about', label: 'Hakkında', icon: Info },
    ],
  },
];

function SettingsNavigation({ pathname, onNavigate }) {
  return (
    <div className="space-y-4">
      {NAV_GROUPS.map(group => (
        <section key={group.label}>
          <p className="mb-1 px-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{group.label}</p>
          <div className="space-y-1">
            {group.items.map(item => {
              const Icon = item.icon;
              const active = item.exact ? pathname === item.path : pathname.startsWith(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={onNavigate}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${active ? 'bg-primary text-primary-foreground shadow-md' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}
                >
                  <Icon className="h-4 w-4" /> {item.label}
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

export default function SettingsLayout() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-card">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <img
              src="/branding/03_PikselPano_Ikon.png"
              alt=""
              aria-hidden="true"
              className="h-8 w-8 flex-shrink-0 rounded-lg bg-white object-contain p-1"
            />
            <h1 className="truncate text-lg font-heading font-bold text-foreground sm:text-xl">PikselPano Yönetimi{IS_LAN ? ' · Okul Ağı' : ''}</h1>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/display" className="flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 sm:px-4">
              <Monitor className="h-4 w-4" /><span className="hidden sm:inline">Panoyu Görüntüle</span><span className="sm:hidden">Pano</span>
            </Link>
            <button type="button" className="rounded-lg border p-2 text-foreground md:hidden" aria-label={mobileOpen ? 'Ayar menüsünü kapat' : 'Ayar menüsünü aç'} aria-expanded={mobileOpen} onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {mobileOpen ? <nav className="max-h-[70vh] overflow-y-auto border-t px-4 py-4 md:hidden" aria-label="Ayar bölümleri"><SettingsNavigation pathname={location.pathname} onNavigate={() => setMobileOpen(false)} /></nav> : null}
      </header>

      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6">
        <nav className="hidden w-60 flex-shrink-0 md:block" aria-label="Ayar bölümleri">
          <div className="sticky top-20"><SettingsNavigation pathname={location.pathname} /></div>
        </nav>
        <main className="min-w-0 flex-1"><Outlet /></main>
      </div>
    </div>
  );
}
