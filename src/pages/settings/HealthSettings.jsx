import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Activity, AlertTriangle, AppWindow, CheckCircle2, CloudSun, DatabaseBackup,
  HardDrive, Monitor, Newspaper, PlayCircle, RefreshCw, Wifi, WifiOff,
} from 'lucide-react';
import { panoApi } from '@/api/localClient';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getStorageUsagePercent, readHealthSuccess, readLastBackupAt } from '@/lib/healthStatus';
import { isSupportedYouTubeUrl, testYouTubeSource } from '@/lib/youtube';
import { IS_LAN, lanRequest } from '@/lib/lanClient';

function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) return 'Bilinmiyor';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

function formatTimestamp(timestamp) {
  if (!timestamp) return 'Henüz kayıt yok';
  return new Intl.DateTimeFormat('tr-TR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(timestamp));
}

function StatusRow({ icon: Icon, title, description, state = 'neutral', value }) {
  const styles = {
    good: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    warning: 'border-amber-200 bg-amber-50 text-amber-700',
    bad: 'border-red-200 bg-red-50 text-red-700',
    neutral: 'border-slate-200 bg-slate-50 text-slate-700',
  };
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-xl border p-3">
      <div className={`rounded-lg border p-2 ${styles[state]}`}><Icon className="h-4 w-4" /></div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-foreground">{title}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{description}</p>
      </div>
      {value ? <Badge variant="outline" className="max-w-[45%] whitespace-normal text-right">{value}</Badge> : null}
    </div>
  );
}

export default function HealthSettings() {
  const [checking, setChecking] = useState(false);
  const [checks, setChecks] = useState(null);
  const [youtubeResults, setYoutubeResults] = useState({});
  const [testingYouTube, setTestingYouTube] = useState(false);

  const { data: videos = [] } = useQuery({
    queryKey: ['youtube'],
    queryFn: () => panoApi.entities.YouTube.list('order'),
    initialData: () => panoApi.entities.YouTube.listSync('order'),
  });
  const { data: slides = [] } = useQuery({
    queryKey: ['slides'],
    queryFn: () => panoApi.entities.Slide.list('order'),
    initialData: () => panoApi.entities.Slide.listSync('order'),
  });

  const youtubeSources = useMemo(() => [
    ...videos.filter(item => item.is_active !== false).map(item => ({
      key: `widget-${item.id}`,
      title: item.title || 'YouTube Widgetı',
      url: item.url,
      area: 'Bağımsız widget',
    })),
    ...slides.filter(item => item.is_active !== false && item.media_type === 'youtube').map(item => ({
      key: `slide-${item.id}`,
      title: item.title || 'YouTube Slaytı',
      url: item.image_url,
      area: 'Slayt alanı',
    })),
  ], [slides, videos]);

  const runChecks = useCallback(async () => {
    setChecking(true);
    let network = false;
    let lanHealth = null;
    try {
      if (IS_LAN) { lanHealth = await lanRequest('health'); network = true; }
      else { const response = await fetch(`/favicon.png?health=${Date.now()}`, { cache: 'no-store' }); network = response.ok; }
    } catch {
      network = false;
    }

    let storage = { usage: null, quota: null, persisted: null, percent: null };
    try {
      const estimate = await navigator.storage?.estimate?.();
      const persisted = await navigator.storage?.persisted?.();
      storage = {
        usage: estimate?.usage ?? null,
        quota: estimate?.quota ?? null,
        persisted: typeof persisted === 'boolean' ? persisted : null,
        percent: getStorageUsagePercent(estimate?.usage, estimate?.quota),
      };
    } catch { /* Tarayıcı depolama ölçümünü desteklemeyebilir. */ }

    let serviceWorker = { supported: 'serviceWorker' in navigator, active: false };
    if (serviceWorker.supported) {
      try {
        const registration = await navigator.serviceWorker.getRegistration();
        serviceWorker = { supported: true, active: Boolean(registration?.active) };
      } catch { /* Kayıt okunamazsa pasif gösterilir. */ }
    }

    setChecks({
      network,
      lanHealth,
      storage,
      serviceWorker,
      viewport: `${window.innerWidth} × ${window.innerHeight}`,
      screen: `${window.screen.width} × ${window.screen.height}`,
      fullscreen: Boolean(document.fullscreenElement),
      weatherAt: readHealthSuccess('weather'),
      newsAt: readHealthSuccess('news'),
      backupAt: readLastBackupAt(),
      checkedAt: Date.now(),
    });
    setChecking(false);
  }, []);

  useEffect(() => { runChecks(); }, [runChecks]);

  const testAllYouTube = async () => {
    if (testingYouTube) return;
    setTestingYouTube(true);
    const next = {};
    for (const source of youtubeSources) {
      if (!isSupportedYouTubeUrl(source.url)) {
        next[source.key] = { state: 'bad', message: 'Geçersiz bağlantı' };
      } else {
        next[source.key] = { state: 'checking', message: 'Kontrol ediliyor…' };
        setYoutubeResults({ ...next });
        try {
          const result = await testYouTubeSource(source.url);
          next[source.key] = { state: 'good', message: result.kind === 'playlist' ? 'Oynatma listesi hazır' : 'Video oynatılabilir' };
        } catch (error) {
          next[source.key] = { state: 'bad', message: error?.message || 'Oynatılamıyor' };
        }
      }
      setYoutubeResults({ ...next });
    }
    setTestingYouTube(false);
  };

  const storageWarning = !IS_LAN && Number.isFinite(checks?.storage?.percent) && checks.storage.percent >= 80;
  const overallGood = checks?.network && !storageWarning;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-2xl font-heading font-bold"><Activity className="h-6 w-6 text-emerald-600" /> Pano Sağlığı</h2>
          <p className="mt-1 text-sm text-muted-foreground">{IS_LAN ? 'Pano sunucusu bağlantısını ve bu yönetim tarayıcısını kontrol edin; uzaktaki ekranın GPU veya donma durumu ölçülmez.' : 'Bu tarayıcıdaki pano, bağlantı ve içerik kaynaklarını kontrol edin'}</p>
        </div>
        <Button variant="outline" onClick={runChecks} disabled={checking}>
          <RefreshCw className={`mr-2 h-4 w-4 ${checking ? 'animate-spin' : ''}`} /> Kontrolleri Yenile
        </Button>
      </div>

      <Card className={overallGood ? 'border-emerald-200 bg-emerald-50/40' : 'border-amber-200 bg-amber-50/40'}>
        <CardContent className="flex items-start gap-3 p-4">
          {overallGood ? <CheckCircle2 className="mt-0.5 h-6 w-6 text-emerald-600" /> : <AlertTriangle className="mt-0.5 h-6 w-6 text-amber-600" />}
          <div>
            <p className="font-semibold">{overallGood ? 'Pano temel kontrolleri iyi durumda' : 'Kontrol edilmesi gereken bir durum var'}</p>
            <p className="mt-1 text-xs text-muted-foreground">Bu bilgiler öğrenci ekranında gösterilmez; yalnızca yönetim amacıyla bu sayfada tutulur.</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Sistem</CardTitle><CardDescription>Ekran ve tarayıcının çalışma durumu</CardDescription></CardHeader>
          <CardContent className="space-y-3">
            <StatusRow icon={checks?.network ? Wifi : WifiOff} title={IS_LAN ? 'Pano sunucusu bağlantısı' : 'İnternet bağlantısı'} description={IS_LAN ? 'Okul ağındaki sunucu ve kayıt dosyasına erişim; internet testi değildir' : 'PikselPano alan adına gerçek bağlantı kontrolü'} state={checks?.network ? 'good' : 'bad'} value={checks?.network ? 'Bağlı' : 'Bağlantı yok'} />
            <StatusRow icon={AppWindow} title="Çevrimdışı uygulama" description={IS_LAN ? 'Pano kabuğu yerel bilgisayardan sunulur; PWA kullanılmaz' : 'PWA servis çalışanı, internet kesilse de pano kabuğunu açık tutar'} state={IS_LAN ? checks?.network ? 'good' : 'bad' : checks?.serviceWorker?.active ? 'good' : 'warning'} value={IS_LAN ? 'Yerel sunucu' : checks?.serviceWorker?.active ? 'Hazır' : 'Pasif'} />
            <StatusRow icon={Monitor} title={IS_LAN ? 'Bu tarayıcının ekranı' : 'Ekran'} description={`Ekran ${checks?.screen || '—'} · Görünen alan ${checks?.viewport || '—'}`} state="good" value={IS_LAN ? 'Yönetim cihazı' : checks?.fullscreen ? 'Tam ekran' : 'Pencere'} />
            <StatusRow icon={HardDrive} title={IS_LAN ? 'Pano bilgisayarındaki kayıtlar' : 'Yerel depolama'} description={IS_LAN ? 'Kalıcı SQLite veritabanı ve günlük dosyalarının toplam boyutu; disk boşluğu ölçülmez' : Number.isFinite(checks?.storage?.usage) ? `${formatBytes(checks.storage.usage)} / ${formatBytes(checks.storage.quota)} kullanılıyor` : 'Tarayıcı kullanım miktarını bildirmedi'} state={IS_LAN ? 'neutral' : storageWarning ? 'warning' : 'good'} value={IS_LAN ? formatBytes(checks?.lanHealth?.storageBytes) : Number.isFinite(checks?.storage?.percent) ? `%${checks.storage.percent.toFixed(1)}` : 'Bilinmiyor'} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Veri Kaynakları ve Yedek</CardTitle><CardDescription>{IS_LAN ? 'Bu tarayıcıda görülen son başarılı çalışma zamanları' : 'Son başarılı çalışma zamanları'}</CardDescription></CardHeader>
          <CardContent className="space-y-3">
            <StatusRow icon={CloudSun} title="Hava durumu" description="Son başarılı veri alımı" state={checks?.weatherAt ? 'good' : 'warning'} value={formatTimestamp(checks?.weatherAt)} />
            <StatusRow icon={Newspaper} title="Eğitim haberleri" description="Son başarılı TRT Eğitim akışı" state={checks?.newsAt ? 'good' : 'warning'} value={formatTimestamp(checks?.newsAt)} />
            <StatusRow icon={DatabaseBackup} title="Son yedek" description="Bu tarayıcıdan indirilen son eksiksiz yedek" state={checks?.backupAt ? 'good' : 'warning'} value={formatTimestamp(checks?.backupAt)} />
            <Button asChild variant="outline" className="w-full"><Link to="/settings/backup">Yedekleme ekranına git</Link></Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div><CardTitle className="flex items-center gap-2"><PlayCircle className="h-5 w-5 text-red-600" /> YouTube Kontrolü</CardTitle><CardDescription className="mt-1">Bağımsız widget ve slayt alanındaki aktif YouTube kaynaklarını gerçekten oynatmayı dener</CardDescription></div>
          <Button onClick={testAllYouTube} disabled={testingYouTube || youtubeSources.length === 0}><PlayCircle className="mr-2 h-4 w-4" /> {testingYouTube ? 'Test Ediliyor…' : 'Tümünü Test Et'}</Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {youtubeSources.map(source => {
            const result = youtubeResults[source.key];
            return <StatusRow key={source.key} icon={PlayCircle} title={source.title} description={`${source.area} · ${source.url || 'Bağlantı yok'}`} state={result?.state === 'good' ? 'good' : result?.state === 'bad' ? 'bad' : result?.state === 'checking' ? 'warning' : 'neutral'} value={result?.message || 'Test edilmedi'} />;
          })}
          {youtubeSources.length === 0 ? <p className="py-6 text-center text-sm text-muted-foreground">Aktif YouTube içeriği bulunmuyor</p> : null}
          <Button asChild variant="ghost" className="w-full"><Link to="/settings/youtube">YouTube ayarlarına git</Link></Button>
        </CardContent>
      </Card>
    </div>
  );
}
