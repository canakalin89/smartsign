import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { panoApi } from '@/api/localClient';
import { fetchAllPaged } from '@/api/entities';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Download, Upload, AlertTriangle, Database, CheckCircle2, X, Monitor } from 'lucide-react';
import { toast } from 'sonner';
import { reportError, reportWarning } from '@/lib/logger';
import { recordBackupCreated } from '@/lib/healthStatus';
import { IS_LAN, buildLanBackup, restoreLanBackup } from '@/lib/lanClient';
import {
  BACKUP_ENTITY_MAP,
  BACKUP_LOCAL_KEYS,
  BACKUP_VERSION,
  createBackupPayload,
  formatBackupBytes,
  summarizeBackup,
  validateBackupPayload,
} from '@/lib/backup';

const MAX_BACKUP_FILE_BYTES = 512 * 1024 * 1024;
const LARGE_BACKUP_FILE_BYTES = 100 * 1024 * 1024;

async function fetchAllForBackup(entityName) {
  const entity = panoApi.entities[entityName];
  if (!entity) throw new Error(`${entityName} veri kaynağı bulunamadı`);
  try {
    return await fetchAllPaged(entity);
  } catch (err) {
    reportWarning('[backup-settings] sayfalı yedek okuma başarısız, tek liste deneniyor', { entityName, error: err });
    const page = await entity.list();
    if (!Array.isArray(page)) throw new Error(`${entityName} kayıtları okunamadı`);
    return page;
  }
}

async function buildBackupPayload() {
  if (IS_LAN) return buildLanBackup();
  const entityEntries = await Promise.all(
    Object.entries(BACKUP_ENTITY_MAP).map(async ([entityName, key]) => [key, await fetchAllForBackup(entityName)])
  );
  const local = {};
  for (const key of BACKUP_LOCAL_KEYS) {
    const value = localStorage.getItem(key);
    if (value !== null) local[key] = value;
  }
  return createBackupPayload({ entities: Object.fromEntries(entityEntries), local });
}

function downloadPayload(payload, prefix = 'pano-yedek') {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const timestamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
  anchor.href = url;
  anchor.download = `${prefix}-${timestamp}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function replaceWithBackup(payload) {
  if (IS_LAN) return restoreLanBackup(payload);
  for (const [entityName, key] of Object.entries(BACKUP_ENTITY_MAP)) {
    const entity = panoApi.entities[entityName];
    if (!entity?.replaceAll) throw new Error(`${entityName} tam geri yüklemeyi desteklemiyor`);
    await entity.replaceAll(payload.entities[key]);
  }
  for (const key of BACKUP_LOCAL_KEYS) {
    const value = payload.local?.[key];
    if (typeof value === 'string') localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  }
}

function BackupSummary({ summary }) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {summary.counts.map(item => (
          <div key={item.key} className="rounded-lg border bg-background px-3 py-2">
            <p className="text-xs text-muted-foreground">{item.label}</p>
            <p className="text-lg font-bold">{item.count}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
        <span>Toplam {summary.totalRecords} kayıt</span>
        <span>Dosya: {formatBackupBytes(summary.fileSize)}</span>
        <span>Düzen: {summary.hasLayout ? 'var' : 'boş'}</span>
        <span>Şablonlar: {summary.hasTemplates ? 'var' : 'boş'}</span>
        <span>Yedek sürümü: {summary.version}</span>
      </div>
    </div>
  );
}

export default function BackupSettings() {
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [progress, setProgress] = useState('');
  const [pendingImport, setPendingImport] = useState(null);
  const [restoreComplete, setRestoreComplete] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    setProgress('Tüm pano verileri hazırlanıyor...');
    try {
      const payload = await buildBackupPayload();
      downloadPayload(payload);
      recordBackupCreated();
      const totalRows = Object.values(payload.entities).reduce((sum, rows) => sum + rows.length, 0);
      toast.success(`Yedek indirildi (${totalRows} kayıt)`);
    } catch (err) {
      reportError('[backup-settings] yedekleme başarısız', err);
      toast.error('Yedekleme tamamlanamadı; eksik dosya oluşturulmadı');
    } finally {
      setExporting(false);
      setProgress('');
    }
  };

  const handleFileSelected = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setRestoreComplete(false);
    if (file.size > MAX_BACKUP_FILE_BYTES) {
      toast.error(`Yedek dosyası çok büyük (${formatBackupBytes(file.size)}). En fazla ${formatBackupBytes(MAX_BACKUP_FILE_BYTES)} desteklenir.`);
      return;
    }
    setProgress('Yedek dosyası doğrulanıyor...');
    try {
      const data = JSON.parse(await file.text());
      const validation = validateBackupPayload(data);
      if (!validation.valid) {
        toast.error(validation.errors[0] || 'Geçersiz yedek dosyası');
        reportWarning('[backup-settings] yedek doğrulama hatası', validation.errors);
        return;
      }
      setPendingImport({ data, name: file.name, summary: summarizeBackup(data, file.size) });
    } catch (err) {
      reportError('[backup-settings] yedek dosyası okunamadı', err);
      toast.error('Yedek dosyası okunamadı veya bozuk');
    } finally {
      setProgress('');
    }
  };

  const handleRestore = async () => {
    if (!pendingImport || importing) return;
    setImporting(true);
    setRestoreComplete(false);
    let safetyBackup = null;
    try {
      setProgress('Mevcut panonun güvenlik kopyası hazırlanıyor...');
      safetyBackup = await buildBackupPayload();
      downloadPayload(safetyBackup, 'pano-geri-yukleme-oncesi');

      setProgress(IS_LAN ? 'Yedekteki pano okul bilgisayarına kuruluyor...' : 'Yedekteki pano bu tarayıcıya kuruluyor...');
      await replaceWithBackup(pendingImport.data);
      await queryClient.invalidateQueries();
      setPendingImport(null);
      setRestoreComplete(true);
      toast.success('Pano yedekteki haliyle geri yüklendi');
    } catch (err) {
      reportError('[backup-settings] geri yükleme başarısız', err);
      if (IS_LAN) {
        toast.error(`Geri yükleme tamamlanamadı: ${err.message}. Sayfayı yenileyip pano verilerini kontrol edin; indirilen güvenlik yedeğini saklayın.`);
      } else if (safetyBackup) {
        setProgress('Hata oluştu; eski pano geri getiriliyor...');
        try {
          await replaceWithBackup(safetyBackup);
          await queryClient.invalidateQueries();
          toast.error('Geri yükleme başarısız oldu; eski pano geri getirildi');
        } catch (rollbackError) {
          reportError('[backup-settings] güvenlik kopyasına dönüş başarısız', rollbackError);
          toast.error('Geri yükleme ve otomatik geri alma başarısız. İndirilen güvenlik yedeğini kullanın.');
        }
      } else {
        toast.error('Geri yükleme başlatılamadı');
      }
    } finally {
      setImporting(false);
      setProgress('');
    }
  };

  const busy = exporting || importing;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-heading font-bold">Yedekleme</h2>
        <p className="mt-1 text-sm text-muted-foreground">{IS_LAN ? 'Okul panosunun eksiksiz yedeğini alın veya mevcut web panonuzu buraya aktarın' : 'Pano verilerinizi başka bir tarayıcıya eksiksiz taşıyın'}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Download className="h-5 w-5 text-primary" /> Yedek Al</CardTitle>
          <CardDescription>
            Ayarlar, içerikler, yüklenen medya, özel modüller, YouTube listeleri, widget düzeni ve kayıtlı şablonlar tek dosyaya alınır.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleExport} disabled={busy}>
            <Download className="mr-2 h-4 w-4" /> {exporting ? 'Yedekleniyor...' : 'Eksiksiz Yedeği İndir (.json)'}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Upload className="h-5 w-5 text-primary" /> Geri Yükle</CardTitle>
          <CardDescription>
            Yedek dosyasındaki pano, {IS_LAN ? 'okul bilgisayarındaki' : 'bu tarayıcıdaki'} mevcut panonun yerine kurulur. Dosya önce doğrulanır; siz onaylamadan hiçbir veri değiştirilmez.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" />
            <div><p className="font-medium">Güvenli değiştirme</p><p>İşlem başlamadan mevcut pano ayrıca indirilir. {IS_LAN ? 'Sunucu tüm verileri tek işlemde değiştirir; işlem yarıda kalırsa eski kayıtlar korunur.' : 'Bir hata oluşursa uygulama bu güvenlik kopyasına otomatik dönmeyi dener.'}</p></div>
          </div>
          <input ref={fileInputRef} type="file" accept="application/json,.json" aria-label="PikselPano yedek dosyası" onChange={handleFileSelected} className="hidden" />
          <Button variant="outline" onClick={() => fileInputRef.current?.click()} disabled={busy}>
            <Upload className="mr-2 h-4 w-4" /> Yedek Dosyasını İncele
          </Button>
        </CardContent>
      </Card>

      {pendingImport ? (
        <Card className="border-blue-300 bg-blue-50/40">
          <CardHeader>
            <div className="flex items-start justify-between gap-3">
              <div><CardTitle>Geri Yükleme Önizlemesi</CardTitle><CardDescription className="mt-1 break-all">{pendingImport.name}</CardDescription></div>
              <Button variant="ghost" size="icon" aria-label="Geri yükleme önizlemesini kapat" onClick={() => setPendingImport(null)} disabled={busy}><X className="h-4 w-4" /></Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <BackupSummary summary={pendingImport.summary} />
            {pendingImport.summary.fileSize >= LARGE_BACKUP_FILE_BYTES ? (
              <p className="rounded-lg bg-amber-100 px-3 py-2 text-xs font-medium text-amber-900">Bu yedek büyük medya dosyaları içeriyor olabilir. Geri yükleme birkaç dakika sürebilir; tarayıcıyı kapatmayın.</p>
            ) : null}
            <div className="flex flex-wrap gap-2">
              <Button onClick={handleRestore} disabled={busy}><Database className="mr-2 h-4 w-4" />{importing ? 'Geri Yükleniyor...' : 'Bu Panoyu Yedektekiyle Değiştir'}</Button>
              <Button variant="outline" onClick={() => setPendingImport(null)} disabled={busy}>İptal</Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {restoreComplete ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-900">
          <div className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5" /><span className="font-medium">Geri yükleme tamamlandı. Pano yeni verilerle hazır.</span></div>
          <Button asChild size="sm"><Link to="/display"><Monitor className="mr-2 h-4 w-4" /> Panoyu Görüntüle</Link></Button>
        </div>
      ) : null}

      {busy && progress ? (
        <div className="flex items-center gap-3 rounded-lg border bg-card p-3 text-sm text-muted-foreground" role="status" aria-live="polite"><Database className="h-4 w-4 animate-pulse text-primary" /> {progress}</div>
      ) : null}

      <p className="text-xs text-muted-foreground">Desteklenen yedek sürümü: {BACKUP_VERSION}</p>
    </div>
  );
}
