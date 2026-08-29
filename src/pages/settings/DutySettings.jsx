import React, { useState } from 'react';
import { panoApi } from '@/api/localClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Trash2, FileUp, Download } from 'lucide-react';
import { toast } from 'sonner';
import { readFirstSheetRows, normalizeRow, pickColumn, pickRawColumn, parseExcelDate, hasAnyColumn } from '@/lib/excelImport';
import { reportError } from '@/lib/logger';

// Excel başlıkları okuldan okula değişebiliyor; yazım farkları kaydı engellemesin.
const AREA_COLUMNS = ['Nöbet Yeri', 'Nöbet Bölgesi', 'Yer', 'Bölge'];
const TEACHER_COLUMNS = ['Öğretmen Adı', 'Öğretmen', 'Adı Soyadı', 'Ad Soyad'];
const DATE_COLUMNS = ['Gün', 'Tarih', 'Nöbet Tarihi'];

export default function DutySettings() {
  const queryClient = useQueryClient();
  const [newEntry, setNewEntry] = useState({ area: '', teacher_name: '', date: '' });
  const [filterDate, setFilterDate] = useState('');
  const [selected, setSelected] = useState([]);

  const toggleSelect = (id) => setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  const toggleAll = () => setSelected(selected.length === filtered.length ? [] : filtered.map(d => d.id));

  const { data: dutyStaff, isLoading } = useQuery({
    queryKey: ['dutyStaff'],
    queryFn: () => panoApi.entities.DutyStaff.list(),
    initialData: () => panoApi.entities.DutyStaff.listSync(),
  });

  const onMutationError = (err) => {
    reportError('[duty-settings] işlem başarısız', err);
    toast.error('İşlem başarısız');
  };

  const createMutation = useMutation({
    mutationFn: (data) => panoApi.entities.DutyStaff.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dutyStaff'] });
      setNewEntry({ area: '', teacher_name: '', date: '' });
      toast.success('Nöbet eklendi');
    },
    onError: onMutationError,
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: (ids) => panoApi.entities.DutyStaff.bulkDelete(ids),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dutyStaff'] });
      setSelected([]);
      toast.success('Seçili nöbetler silindi');
    },
    onError: onMutationError,
  });

  const restoreMutation = useMutation({
    mutationFn: (staff) => {
      const { id, created_date, updated_date, created_by, updated_by, ...data } = staff;
      return panoApi.entities.DutyStaff.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dutyStaff'] });
      toast.success('Nöbet kaydı geri getirildi');
    },
    onError: onMutationError,
  });

  const deleteMutation = useMutation({
    mutationFn: (staff) => panoApi.entities.DutyStaff.delete(staff.id),
    onSuccess: (_, staff) => {
      queryClient.invalidateQueries({ queryKey: ['dutyStaff'] });
      toast.success('Nöbet silindi', {
        action: { label: 'Geri Al', onClick: () => restoreMutation.mutate(staff) },
      });
    },
    onError: onMutationError,
  });

  const handleAdd = () => {
    if (!newEntry.area || !newEntry.teacher_name || !newEntry.date) {
      toast.error('Lütfen tüm alanları doldurun');
      return;
    }
    createMutation.mutate(newEntry);
  };

  const handleExcelUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const rows = (await readFirstSheetRows(file)).map(normalizeRow);

      if (rows.length === 0) {
        toast.error('Excel dosyası boş');
        return;
      }

      // Başlıklar hiç tutmuyorsa sorun tarih formatı değil; doğru hatayı göster.
      if (!hasAnyColumn(rows, AREA_COLUMNS) || !hasAnyColumn(rows, TEACHER_COLUMNS) || !hasAnyColumn(rows, DATE_COLUMNS)) {
        toast.error('Sütun başlıkları bulunamadı (Nöbet Yeri, Öğretmen Adı, Gün)');
        return;
      }

      let skipped = 0;
      const records = rows.reduce((acc, row) => {
        const area = pickColumn(row, AREA_COLUMNS);
        const teacherName = pickColumn(row, TEACHER_COLUMNS);
        const isoDate = parseExcelDate(pickRawColumn(row, DATE_COLUMNS));
        if (!area || !teacherName || !isoDate) { skipped += 1; return acc; }
        acc.push({ area, teacher_name: teacherName, date: isoDate });
        return acc;
      }, []);

      if (records.length === 0) {
        toast.error('Geçerli kayıt bulunamadı (tarih formatı: gg.aa.yyyy)');
        return;
      }

      // Aynı dosya iki kez yüklendiğinde kayıtlar çiftlenmesin: yalnızca dosyada
      // geçen günlere ait mevcut kayıtlar silinip yerlerine dosyadakiler yazılır.
      // Dosyada olmayan günlerin (başka hafta/dönem) nöbetleri korunur.
      const importedDates = new Set(records.map(r => r.date));
      const replaced = (dutyStaff || []).filter(d => importedDates.has(d.date));
      if (replaced.length > 0) {
        const onaylandi = confirm(
          `Dosyada ${records.length} nöbet kaydı bulundu (${importedDates.size} farklı gün).\n\n` +
          `Bu günlere ait mevcut ${replaced.length} kayıt SİLİNİP yerine dosyadakiler yazılacak. ` +
          `Dosyada geçmeyen günlerin nöbetleri korunur.\n\n` +
          `Bu işlem geri alınamaz. Devam edilsin mi?`
        );
        if (!onaylandi) {
          toast.info('Yükleme iptal edildi');
          return;
        }
      }

      const preserved = (dutyStaff || []).filter(d => !importedDates.has(d.date));
      await panoApi.entities.DutyStaff.replaceAll([...preserved, ...records]);
      queryClient.invalidateQueries({ queryKey: ['dutyStaff'] });
      const created = records.length;
      let msg = replaced.length > 0
        ? `${created} nöbet yüklendi (${replaced.length} eski kayıt değiştirildi)`
        : `${created} nöbet yüklendi`;
      if (skipped > 0) msg += `, ${skipped} satır atlandı (tarih formatı: gg.aa.yyyy)`;
      toast.success(msg);
    } catch (error) {
      toast.error('Excel dosyası yüklenemedi');
      reportError('[duty-settings] Excel dosyası yüklenemedi', error);
    } finally {
      // Hata sonrası aynı dosya yeniden seçilebilsin diye her durumda temizlenir.
      e.target.value = '';
    }
  };

  const filtered = filterDate === '' ? dutyStaff : dutyStaff.filter(d => d.date === filterDate);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-heading font-bold">Nöbet Programı</h2>
        <p className="text-sm text-muted-foreground mt-1">Nöbetçi öğretmen bilgilerini yönetin</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <CardTitle>Yeni Nöbet Ekle</CardTitle>
            <div className="flex items-center gap-2">
              <a
                href="/ornek-ogretmen-nobet.xlsx"
                download
                className="flex items-center gap-2 px-3 py-2 border rounded-lg hover:bg-muted transition-colors text-sm text-slate-600"
                title="Örnek Excel şablonunu indir (Gün, Nöbet Yeri, Öğretmen Adı)"
              >
                <Download className="w-4 h-4" /> Örnek İndir
              </a>
              <label className="cursor-pointer">
                <div className="flex items-center gap-2 px-3 py-2 border rounded-lg hover:bg-muted transition-colors text-sm">
                  <FileUp className="w-4 h-4" /> Excel Yükle
                </div>
                <input type="file" accept=".xlsx,.xls" onChange={handleExcelUpload} className="hidden" />
              </label>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Excel sütunları: <span className="font-medium">Gün</span> (gg.aa.yyyy) · <span className="font-medium">Nöbet Yeri</span> · <span className="font-medium">Öğretmen Adı</span>
          </p>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex-1 space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Nöbet Alanı</label>
              <Input
                aria-label="Nöbet alanı"
                value={newEntry.area}
                onChange={e => setNewEntry(prev => ({ ...prev, area: e.target.value }))}
                placeholder="Örn: Bahçe, 1. Kat"
              />
            </div>
            <div className="flex-1 space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Öğretmen Adı</label>
              <Input
                aria-label="Nöbetçi öğretmen adı"
                value={newEntry.teacher_name}
                onChange={e => setNewEntry(prev => ({ ...prev, teacher_name: e.target.value }))}
                placeholder="Ad Soyad"
              />
            </div>
            <div className="w-44 space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Tarih</label>
              <Input
                aria-label="Nöbet tarihi"
                type="date"
                value={newEntry.date}
                onChange={e => setNewEntry(prev => ({ ...prev, date: e.target.value }))}
              />
            </div>
            <Button onClick={handleAdd} disabled={createMutation.isPending}>
              <Plus className="w-4 h-4 mr-1" /> Ekle
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle>Nöbet Listesi</CardTitle>
            <div className="flex flex-wrap items-center gap-3">
              <Input
                type="date"
                value={filterDate}
                aria-label="Nöbet listesini tarihe göre filtrele"
                onChange={e => { setFilterDate(e.target.value); setSelected([]); }}
                className="w-40"
              />
              {selected.length > 0 && (
                <Button variant="destructive" size="sm" onClick={() => {
                  if (confirm(`Seçili ${selected.length} nöbet kaydı silinsin mi?`)) bulkDeleteMutation.mutate(selected);
                }} disabled={bulkDeleteMutation.isPending}>
                  <Trash2 className="w-4 h-4 mr-2" />
                  {selected.length} Sil
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8"><div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" /></div>
          ) : filtered.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">Henüz nöbet kaydı yok</p>
          ) : (
            <div className="overflow-x-auto"><Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10">
                    <input
                      type="checkbox"
                      aria-label="Görünen nöbetlerin tümünü seç"
                      checked={selected.length === filtered.length && filtered.length > 0}
                      onChange={toggleAll}
                      className="cursor-pointer"
                    />
                  </TableHead>
                  <TableHead>Tarih</TableHead>
                  <TableHead>Nöbet Alanı</TableHead>
                  <TableHead>Öğretmen</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map(staff => (
                  <TableRow key={staff.id} className={selected.includes(staff.id) ? 'bg-muted/50' : ''}>
                    <TableCell>
                      <input
                        type="checkbox"
                        aria-label={`${staff.teacher_name} nöbet kaydını seç`}
                        checked={selected.includes(staff.id)}
                        onChange={() => toggleSelect(staff.id)}
                        className="cursor-pointer"
                      />
                    </TableCell>
                    <TableCell className="font-medium">
                      {new Date(staff.date + 'T00:00:00').toLocaleDateString('tr-TR', { year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'long' })}
                    </TableCell>
                    <TableCell>{staff.area}</TableCell>
                    <TableCell>{staff.teacher_name}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" aria-label={`${staff.teacher_name} nöbet kaydını sil`} onClick={() => deleteMutation.mutate(staff)}>
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table></div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
