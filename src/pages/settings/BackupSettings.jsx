import React, { useRef, useState } from 'react';
import { panoApi } from '@/api/localClient';
import { fetchAllPaged, chunkedBulkCreate } from '@/api/entities';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Download, Upload, AlertTriangle, Database } from 'lucide-react';
import { toast } from 'sonner';
import { reportError, reportWarning } from '@/lib/logger';
import { LAYOUT_STORAGE_KEY, TEMPLATE_STORAGE_KEY } from '@/lib/panoLayoutStorage';

const ENTITY_MAP = {
  SchoolSettings: 'school_settings',
  Announcement: 'announcements',
  DutyStaff: 'duty_staff',
  Slide: 'slides',
  SchoolBirthday: 'birthdays',
  CustomModule: 'custom_modules',
  YouTube: 'youtube',
};

const LOCAL_KEYS = [LAYOUT_STORAGE_KEY, TEMPLATE_STORAGE_KEY];

const BACKUP_VERSION = 1;

async function fetchAllForBackup(entityName) {
  const entity = panoApi.entities[entityName];
  if (!entity) return [];
  try {
    return await fetchAllPaged(entity);
  } catch (err) {
    reportWarning('[backup-settings] sayfalı yedek okuma başarısız', { entityName, error: err });
    try {
      const page = await entity.list();
      return Array.isArray(page) ? page : [];
    } catch {
      return [];
    }
  }
}

function stripServerFields(record) {
  const { id, created_date, updated_date, created_by, updated_by, ...rest } = record || {};
  return rest;
}

export default function BackupSettings() {
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [progress, setProgress] = useState('');

  const handleExport = async () => {
    setExporting(true);
    setProgress('Veriler hazırlanıyor...');
    try {
      const payload = {
        version: BACKUP_VERSION,
        exported_at: new Date().toISOString(),
        app: 'pikselpano',
        entities: {},
        local: {},
      };

      for (const [entityName, key] of Object.entries(ENTITY_MAP)) {
        setProgress(`Aktarılıyor: ${entityName}...`);
        payload.entities[key] = await fetchAllForBackup(entityName);
      }

      for (const k of LOCAL_KEYS) {
        const v = localStorage.getItem(k);
        if (v !== null) payload.local[k] = v;
      }

      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const ts = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
      a.href = url;
      a.download = `pano-yedek-${ts}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      const totalRows = Object.values(payload.entities).reduce((s, arr) => s + (arr?.length || 0), 0);
      toast.success(`Yedek indirildi (${totalRows} kayıt)`);
    } catch (err) {
      reportError('[backup-settings] yedekleme başarısız', err);
      toast.error('Yedekleme başarısız');
    } finally {
      setExporting(false);
      setProgress('');
    }
  };

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!confirm('Yedek dosyasını geri yüklemek istediğinizden emin misiniz?\nTüm mevcut veriler (duyurular, nöbet, slayt, doğum günleri vb.) SİLİNİP yedektekilerle değiştirilecektir. Bu işlem geri alınamaz.')) {
      e.target.value = '';
      return;
    }

    setImporting(true);
    setProgress('Dosya okunuyor...');
    try {
      const text = await file.text();
      const data = JSON.parse(text);

      if (!data || typeof data !== 'object' || !data.entities) {
        toast.error('Geçersiz yedek dosyası');
        return;
      }
      if (data.version && data.version > BACKUP_VERSION) {
        toast.error(`Bu yedek daha yeni bir sürümden (${data.version}); içe aktarılamaz`);
        return;
      }

      let totalCreated = 0;
      let totalFailed = 0;

      for (const [entityName, key] of Object.entries(ENTITY_MAP)) {
        const rows = data.entities?.[key];
        if (!Array.isArray(rows) || rows.length === 0) continue;
        setProgress(`İçe aktarılıyor: ${entityName} (${rows.length})...`);
        const entity = panoApi.entities[entityName];
        if (!entity) { totalFailed += rows.length; continue; }

        const cleaned = rows.map(stripServerFields);

        // SchoolSettings singleton: mevcut kaydı güncelle, yoksa oluştur
        if (entityName === 'SchoolSettings') {
          const record = cleaned[0];
          if (!record) continue;
          try {
            const existing = await entity.list();
            if (existing.length > 0) {
              await entity.update(existing[0].id, record);
            } else {
              await entity.create(record);
            }
            totalCreated += 1;
          } catch (err) {
            reportError('[backup-settings] SchoolSettings güncellenemedi', err);
            totalFailed += 1;
          }
          continue;
        }

        // Diğer entityler: mevcut verileri temizle, yedektekini yükle
        try {
          await entity.deleteAll();
        } catch (err) {
          reportWarning('[backup-settings] mevcut kayıtlar silinemedi', { entityName, error: err });
        }

        const { created, failedChunks } = await chunkedBulkCreate(entity, cleaned);
        totalCreated += created;
        if (failedChunks > 0) {
          const start = created;
          for (let i = start; i < cleaned.length; i += 1) {
            try { await entity.create(cleaned[i]); totalCreated += 1; }
            catch (err) {
              reportError('[backup-settings] kayıt eklenemedi', { entityName, error: err });
              totalFailed += 1;
            }
          }
        }
      }

      if (data.local && typeof data.local === 'object') {
        for (const k of LOCAL_KEYS) {
          if (typeof data.local[k] === 'string') {
            try { localStorage.setItem(k, data.local[k]); } catch (err) {
              reportWarning('[backup-settings] yerel ayar yazılamadı', { key: k, error: err });
            }
          }
        }
      }

      queryClient.invalidateQueries();

      if (totalFailed > 0) {
        toast.success(`${totalCreated} kayıt geri yüklendi, ${totalFailed} kayıt başarısız`);
      } else {
        toast.success(`${totalCreated} kayıt geri yüklendi`);
      }
    } catch (err) {
      reportError('[backup-settings] geri yükleme başarısız', err);
      toast.error('Geri yükleme başarısız: dosya okunamadı veya bozuk');
    } finally {
      setImporting(false);
      setProgress('');
      e.target.value = '';
    }
  };

  const busy = exporting || importing;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-heading font-bold">Yedekleme</h2>
        <p className="text-sm text-muted-foreground mt-1">Pano verilerinizi yedekleyin veya geri yükleyin</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="w-5 h-5 text-primary" /> Yedek Al
          </CardTitle>
          <CardDescription>
            Tüm pano verilerini (ayarlar, duyurular, nöbet, slayt, doğum günleri, özel modüller, YouTube) ve yerel pano düzenini tek bir JSON dosyası olarak indirin.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleExport} disabled={busy}>
            <Download className="w-4 h-4 mr-2" />
            {exporting ? 'Yedekleniyor...' : 'Yedeği İndir (.json)'}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5 text-primary" /> Geri Yükle
          </CardTitle>
          <CardDescription>
            Daha önce indirdiğiniz bir yedek dosyasını seçin; kayıtlar pano verilerinize eklenir.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">
            <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium">Dikkat</p>
              <p>Geri yükleme mevcut tüm verilerin üzerine YAZAR — duyurular, nöbet, slayt, doğum günleri ve ayarlar yedekteki haliyle değiştirilir. Bu işlem geri alınamaz.</p>
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImport}
            className="hidden"
          />
          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            disabled={busy}
          >
            <Upload className="w-4 h-4 mr-2" />
            {importing ? 'Geri Yükleniyor...' : 'Yedek Dosyası Seç'}
          </Button>
        </CardContent>
      </Card>

      {busy && progress && (
        <div className="flex items-center gap-3 rounded-lg border bg-card p-3 text-sm text-muted-foreground">
          <Database className="w-4 h-4 animate-pulse text-primary" />
          {progress}
        </div>
      )}
    </div>
  );
}
