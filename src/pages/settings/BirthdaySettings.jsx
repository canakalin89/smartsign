import React, { useMemo, useState } from 'react';
import { panoApi } from '@/api/localClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Trash2, Upload, FileUp, Pencil, Check, X, CalendarArrowUp, Download } from 'lucide-react';
import { toast } from 'sonner';
import { readFirstSheetRows, readSheetMatrix, normalizeRow, pickColumn, pickRawColumn, parseExcelDate, hasAnyColumn, parseLabelValueBlocks } from '@/lib/excelImport';
import { reportError } from '@/lib/logger';
import { MAX_BIRTHDAY_PHOTO_BYTES, validateImageFile } from '@/lib/settingsValidation';

const roleLabels = { student: 'Öğrenci', teacher: 'Öğretmen', staff: 'Personel' };

// Excel başlıkları okuldan okula değişebiliyor; yazım farkları kaydı engellemesin.
const NAME_COLUMNS = ['Adı Soyadı', 'Ad Soyad', 'Adı', 'İsim', 'Öğrenci Adı', 'Ad'];
const DATE_COLUMNS = ['Doğum Tarihi', 'Doğum Günü', 'Tarih'];

// e-Okul "Fotoğraflı Kimlikli Öğrenci Listesi" raporu tablo değil; her öğrenci için
// alt alta "etiket : değer" bloğu üretir. Yalnızca ad ve doğum tarihi okunur —
// T.C. kimlik no, anne/baba adı, cinsiyet ve sınıf bilgisine dokunulmaz.
const EOKUL_FIELDS = {
  name: ['Adı Soyadı', 'Ad Soyad', 'Adı'],
  birthDate: ['Doğum Tarihi', 'Doğum Günü'],
};

export default function BirthdaySettings() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ name: '', birth_date: '', role: 'student', photo_url: '' });
  const [selected, setSelected] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [isImporting, setIsImporting] = useState(false);
  const [filterYear, setFilterYear] = useState('all');
  const [filterName, setFilterName] = useState('');

  const toggleSelect = (id) => setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  // Seçim yalnızca görünen kayıtlar üzerinde çalışır; filtre dışındaki bir kaydın
  // farkında olmadan silinmesini önlemek için filtre değişince seçim temizlenir.
  const toggleAll = () => setSelected(
    selected.length === visibleBirthdays.length ? [] : visibleBirthdays.map(b => b.id)
  );
  const changeFilterYear = (value) => { setFilterYear(value); setSelected([]); };
  const changeFilterName = (value) => { setFilterName(value); setSelected([]); };

  const onMutationError = (err) => {
    reportError('[birthday-settings] işlem başarısız', err);
    toast.error('İşlem başarısız');
  };

  const bulkDeleteMutation = useMutation({
    mutationFn: (ids) => panoApi.entities.SchoolBirthday.bulkDelete(ids),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['birthdays'] });
      setSelected([]);
      toast.success('Seçili kayıtlar silindi');
    },
    onError: onMutationError,
  });

  const deleteAllMutation = useMutation({
    mutationFn: () => panoApi.entities.SchoolBirthday.deleteAll(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['birthdays'] });
      setSelected([]);
      toast.success('Tüm doğum günleri silindi');
    },
    onError: onMutationError,
  });

  const { data: birthdays } = useQuery({
    queryKey: ['birthdays'],
    queryFn: async () => {
      let all = [];
      let skip = 0;
      const pageSize = 100;
      while (true) {
        const page = await panoApi.entities.SchoolBirthday.list('created_date', pageSize, skip);
        all = [...all, ...page];
        if (page.length < pageSize) break;
        skip += pageSize;
      }
      return all;
    },
    initialData: () => panoApi.entities.SchoolBirthday.listSync('created_date'),
  });

  const availableYears = useMemo(() => {
    const years = new Set();
    for (const b of birthdays || []) {
      const year = String(b.birth_date || '').slice(0, 4);
      if (/^\d{4}$/.test(year)) years.add(year);
    }
    return [...years].sort((a, b) => b.localeCompare(a));
  }, [birthdays]);

  const visibleBirthdays = useMemo(() => {
    const query = filterName.trim().toLocaleLowerCase('tr');
    return (birthdays || []).filter(b => {
      if (filterYear !== 'all' && String(b.birth_date || '').slice(0, 4) !== filterYear) return false;
      if (query && !String(b.name || '').toLocaleLowerCase('tr').includes(query)) return false;
      return true;
    });
  }, [birthdays, filterYear, filterName]);

  const createMutation = useMutation({
    mutationFn: (data) => panoApi.entities.SchoolBirthday.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['birthdays'] });
      setForm({ name: '', birth_date: '', role: 'student', photo_url: '' });
      toast.success('Doğum günü eklendi');
    },
    onError: onMutationError,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => panoApi.entities.SchoolBirthday.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['birthdays'] });
      setEditingId(null);
      toast.success('Güncellendi');
    },
    onError: onMutationError,
  });

  const shiftDatesMutation = useMutation({
    mutationFn: async (direction) => {
      let all = [];
      let skip = 0;
      const pageSize = 100;
      while (true) {
        const page = await panoApi.entities.SchoolBirthday.filter({}, 'created_date', pageSize, skip);
        all = [...all, ...page];
        if (page.length < pageSize) break;
        skip += pageSize;
      }
      let shiftedCount = 0;
      const shifted = all.map(b => {
        if (!b.birth_date) return b;
        const [y, m, d] = b.birth_date.split('-').map(Number);
        if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) return b;
        // Yerel saatte gün kaydır; getFullYear/getMonth/getDate yerel — toISOString kullanma (UTC kayması)
        const next = new Date(y, m - 1, d + direction);
        const newDate = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(next.getDate()).padStart(2, '0')}`;
        shiftedCount += 1;
        return { ...b, birth_date: newDate };
      });
      await panoApi.entities.SchoolBirthday.replaceAll(shifted);
      return shiftedCount;
    },
    onSuccess: (count, direction) => {
      queryClient.invalidateQueries({ queryKey: ['birthdays'] });
      const msg = direction === 1 ? 'ileri alındı' : 'geri alındı';
      toast.success(`${count} kayıt 1 gün ${msg}`);
    },
    onError: onMutationError,
  });

  const restoreMutation = useMutation({
    mutationFn: (birthday) => {
      const { id, created_date, updated_date, created_by, updated_by, ...data } = birthday;
      return panoApi.entities.SchoolBirthday.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['birthdays'] });
      toast.success('Doğum günü kaydı geri getirildi');
    },
    onError: onMutationError,
  });

  const deleteMutation = useMutation({
    mutationFn: (birthday) => panoApi.entities.SchoolBirthday.delete(birthday.id),
    onSuccess: (_, birthday) => {
      queryClient.invalidateQueries({ queryKey: ['birthdays'] });
      toast.success('Doğum günü silindi', {
        action: { label: 'Geri Al', onClick: () => restoreMutation.mutate(birthday) },
      });
    },
    onError: onMutationError,
  });

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const validationError = validateImageFile(file, { maxBytes: MAX_BIRTHDAY_PHOTO_BYTES });
    if (validationError) {
      toast.error(validationError);
      e.target.value = '';
      return;
    }
    try {
      const { file_url } = await panoApi.integrations.Core.UploadFile({ file });
      setForm(prev => ({ ...prev, photo_url: file_url }));
    } catch (err) {
      reportError('[birthday-settings] fotoğraf yüklenemedi', err);
      toast.error('Fotoğraf yüklenemedi');
    } finally {
      e.target.value = '';
    }
  };

  const handleAdd = () => {
    const name = form.name.trim();
    if (!name || !form.birth_date) {
      toast.error('Ad ve doğum tarihi zorunludur');
      return;
    }
    createMutation.mutate({ ...form, name });
  };

  const handleUpdate = (id) => {
    const name = String(editForm.name || '').trim();
    if (!name || !editForm.birth_date) {
      toast.error('Ad ve doğum tarihi zorunludur');
      return;
    }
    updateMutation.mutate({ id, data: { ...editForm, name } });
  };

  const handleExcelUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsImporting(true);
    try {
      const matrix = await readSheetMatrix(file);

      if (matrix.length === 0) {
        toast.error('Excel dosyası boş');
        return;
      }

      let skipped = 0;

      // Önce e-Okul düzeni denenir; kayıt çıkmazsa tablo düzenine düşülür.
      let records = parseLabelValueBlocks(matrix, EOKUL_FIELDS).reduce((acc, block) => {
        const name = block.name ? String(block.name).trim() : '';
        const birthDate = parseExcelDate(block.birthDate);
        if (!name || !birthDate) { skipped += 1; return acc; }
        acc.push({ name, birth_date: birthDate, role: 'student' });
        return acc;
      }, []);

      if (records.length === 0) {
        skipped = 0;
        const rows = (await readFirstSheetRows(file)).map(normalizeRow);

        // Başlıklar hiç tutmuyorsa sorun tarih formatı değil; doğru hatayı göster.
        if (!hasAnyColumn(rows, NAME_COLUMNS) || !hasAnyColumn(rows, DATE_COLUMNS)) {
          toast.error('Sütun başlıkları bulunamadı (Adı Soyadı, Doğum Tarihi)');
          return;
        }

        records = rows.reduce((acc, row) => {
          const name = pickColumn(row, NAME_COLUMNS);
          const birthDate = parseExcelDate(pickRawColumn(row, DATE_COLUMNS));
          if (!name || !birthDate) { skipped += 1; return acc; }
          acc.push({ name, birth_date: birthDate, role: 'student' });
          return acc;
        }, []);
      }

      if (records.length === 0) {
        toast.error('Geçerli kayıt bulunamadı (tarih formatı: gg.aa.yyyy)');
        return;
      }

      // Aynı dosya iki kez yüklendiğinde kayıtlar çiftlenmesin: içe aktarılan
      // kayıtlar öğrenci olarak eklendiği için mevcut öğrenci kayıtları silinip
      // yerlerine dosyadakiler yazılır. Elle eklenen öğretmen/personel korunur.
      const existingStudents = (birthdays || []).filter(b => !b.role || b.role === 'student');
      if (existingStudents.length > 0) {
        const onaylandi = confirm(
          `Dosyada ${records.length} kayıt bulundu.\n\n` +
          `Mevcut ${existingStudents.length} öğrenci kaydı SİLİNİP yerine dosyadakiler yazılacak. ` +
          `Elle eklediğiniz öğretmen ve personel kayıtları korunur.\n\n` +
          `Bu işlem geri alınamaz. Devam edilsin mi?`
        );
        if (!onaylandi) {
          toast.info('Yükleme iptal edildi');
          return;
        }
      }

      const preserved = (birthdays || []).filter(b => b.role && b.role !== 'student');
      await panoApi.entities.SchoolBirthday.replaceAll([...preserved, ...records]);
      queryClient.invalidateQueries({ queryKey: ['birthdays'] });
      const created = records.length;
      let msg = existingStudents.length > 0
        ? `${created} doğum günü yüklendi (${existingStudents.length} eski kayıt değiştirildi)`
        : `${created} doğum günü yüklendi`;
      if (skipped > 0) msg += `, ${skipped} satır atlandı (tarih formatı: gg.aa.yyyy)`;
      toast.success(msg);
    } catch (error) {
      toast.error('Excel dosyası yüklenemedi');
      reportError('[birthday-settings] Excel dosyası yüklenemedi', error);
    } finally {
      setIsImporting(false);
      // Hata sonrası aynı dosya yeniden seçilebilsin diye her durumda temizlenir.
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-heading font-bold">Doğum Günleri</h2>
        <p className="text-sm text-muted-foreground mt-1">Doğum günü kutlamalarını yönetin</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <CardTitle>Yeni Doğum Günü Ekle</CardTitle>
            <div className="flex items-center gap-2">
              <a
                href="/ornek-ogrenci-dogum-gunleri.xlsx"
                download
                className="flex items-center gap-2 px-3 py-2 border rounded-lg hover:bg-muted transition-colors text-sm text-slate-600"
                title="Örnek Excel şablonunu indir (Adı Soyadı, Doğum Tarihi — gg.aa.yyyy)"
              >
                <Download className="w-4 h-4" /> Örnek İndir
              </a>
              <label className={`cursor-pointer ${isImporting ? 'pointer-events-none opacity-60' : ''}`}>
                <div className="flex items-center gap-2 px-3 py-2 border rounded-lg hover:bg-muted transition-colors text-sm">
                  <FileUp className="w-4 h-4" /> {isImporting ? 'Yükleniyor…' : 'Excel Yükle'}
                </div>
                <input type="file" accept=".xlsx,.xls" onChange={handleExcelUpload} className="hidden" disabled={isImporting} />
              </label>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Excel sütunları: <span className="font-medium">Adı Soyadı</span> · <span className="font-medium">Doğum Tarihi</span> (gg.aa.yyyy)
            <br />
            e-Okul <span className="font-medium">Fotoğraflı Kimlikli Öğrenci Listesi</span> raporu da doğrudan yüklenebilir; dönüştürmeye gerek yok. Yalnızca ad ve doğum tarihi alınır.
          </p>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3 items-end flex-wrap">
            <div className="flex-1 min-w-[160px] space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Ad Soyad</label>
              <Input aria-label="Doğum günü adı soyadı" value={form.name} onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))} placeholder="Ad Soyad" />
            </div>
            <div className="w-40 space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Doğum Tarihi</label>
              <Input aria-label="Doğum tarihi" type="date" value={form.birth_date} onChange={e => setForm(prev => ({ ...prev, birth_date: e.target.value }))} />
            </div>
            <div className="w-32 space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Tür</label>
              <Select value={form.role} onValueChange={val => setForm(prev => ({ ...prev, role: val }))}>
                <SelectTrigger aria-label="Doğum günü kayıt türü"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="student">Öğrenci</SelectItem>
                  <SelectItem value="teacher">Öğretmen</SelectItem>
                  <SelectItem value="staff">Personel</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <label className="cursor-pointer" htmlFor="birthday-photo">
              <div className="flex items-center gap-1 px-3 py-2 border rounded-lg hover:bg-muted transition-colors text-sm h-9">
                <Upload className="w-3.5 h-3.5" /> Foto
              </div>
              <input id="birthday-photo" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={handlePhotoUpload} className="hidden" />
            </label>
            <Button onClick={handleAdd} disabled={createMutation.isPending}>
              <Plus className="w-4 h-4 mr-1" /> Ekle
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <CardTitle>
              Kayıtlı Doğum Günleri ({birthdays.length})
              {visibleBirthdays.length !== birthdays.length && (
                <span className="ml-2 text-sm font-normal text-muted-foreground">
                  {visibleBirthdays.length} kayıt gösteriliyor
                </span>
              )}
            </CardTitle>
            <div className="flex flex-wrap gap-2">
              {selected.length > 0 && (
                <Button variant="destructive" size="sm" onClick={() => {
                  if (confirm(`Seçili ${selected.length} doğum günü kaydı silinsin mi?`)) bulkDeleteMutation.mutate(selected);
                }} disabled={bulkDeleteMutation.isPending}>
                  <Trash2 className="w-4 h-4 mr-2" />
                  {selected.length} Kaydı Sil
                </Button>
              )}
              <Button
                variant="destructive"
                size="sm"
                onClick={() => {
                  if (confirm('TÜM doğum günlerini silmek istediğinizden emin misiniz?')) {
                    deleteAllMutation.mutate();
                  }
                }}
                disabled={deleteAllMutation.isPending}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                {deleteAllMutation.isPending ? 'Siliniyor...' : 'Tümünü Sil'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (confirm('Tüm doğum günlerini 1 gün geri almak istediğinizden emin misiniz?')) {
                    shiftDatesMutation.mutate(-1);
                  }
                }}
                disabled={shiftDatesMutation.isPending}
              >
                <CalendarArrowUp className="w-4 h-4 mr-2 rotate-180" />
                {shiftDatesMutation.isPending ? 'Güncelleniyor...' : 'Tarihleri 1 Gün Geri Al'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (confirm('Tüm doğum günlerini 1 gün ileri almak istediğinizden emin misiniz?')) {
                    shiftDatesMutation.mutate(1);
                  }
                }}
                disabled={shiftDatesMutation.isPending}
              >
                <CalendarArrowUp className="w-4 h-4 mr-2" />
                {shiftDatesMutation.isPending ? 'Güncelleniyor...' : 'Tarihleri 1 Gün İlerlet'}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {birthdays.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <Select value={filterYear} onValueChange={changeFilterYear}>
                <SelectTrigger className="w-44" aria-label="Doğum yılı filtresi">
                  <SelectValue placeholder="Doğum yılı" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm yıllar</SelectItem>
                  {availableYears.map(year => (
                    <SelectItem key={year} value={year}>{year} doğumlular</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                placeholder="Ada göre ara"
                value={filterName}
                onChange={e => changeFilterName(e.target.value)}
                aria-label="Doğum günlerinde ada göre ara"
                className="w-56"
              />
              {(filterYear !== 'all' || filterName) && (
                <>
                  <Button variant="ghost" size="sm" onClick={() => { changeFilterYear('all'); setFilterName(''); }}>
                    <X className="w-4 h-4 mr-1" /> Filtreyi temizle
                  </Button>
                  {visibleBirthdays.length > 0 && (
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => {
                        if (confirm(`Filtreye uyan ${visibleBirthdays.length} kayıt silinecek. Bu işlem geri alınamaz. Devam edilsin mi?`)) {
                          bulkDeleteMutation.mutate(visibleBirthdays.map(b => b.id));
                        }
                      }}
                      disabled={bulkDeleteMutation.isPending}
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Filtrelenen {visibleBirthdays.length} Kaydı Sil
                    </Button>
                  )}
                </>
              )}
            </div>
          )}
          {birthdays.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">Henüz kayıt yok</p>
          ) : visibleBirthdays.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">Filtreye uyan kayıt yok</p>
          ) : (
            <div className="overflow-x-auto"><Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10">
                    <input
                      type="checkbox"
                      aria-label="Görünen doğum günlerinin tümünü seç"
                      checked={selected.length === visibleBirthdays.length && visibleBirthdays.length > 0}
                      onChange={toggleAll}
                      className="cursor-pointer"
                    />
                  </TableHead>
                  <TableHead>Ad Soyad</TableHead>
                  <TableHead>Doğum Tarihi</TableHead>
                  <TableHead>Tür</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleBirthdays.map(b => (
                  <TableRow key={b.id} className={selected.includes(b.id) ? 'bg-muted/50' : ''}>
                    <TableCell>
                      <input
                        type="checkbox"
                        aria-label={`${b.name} doğum günü kaydını seç`}
                        checked={selected.includes(b.id)}
                        onChange={() => toggleSelect(b.id)}
                        className="cursor-pointer"
                      />
                    </TableCell>
                    <TableCell className="font-medium">
                      {editingId === b.id ? (
                          <Input
                            aria-label={`${b.name} adı soyadı`}
                          value={editForm.name || ''}
                          onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
                          className="h-7 text-sm"
                          autoFocus
                        />
                      ) : (
                        <div className="flex items-center gap-2">
                          {b.photo_url && <img src={b.photo_url} alt={b.name || ''} className="w-7 h-7 rounded-full object-cover" />}
                          {b.name}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      {editingId === b.id ? (
                          <Input
                            aria-label={`${b.name} doğum tarihi`}
                          type="date"
                          value={editForm.birth_date || ''}
                          onChange={e => setEditForm(f => ({ ...f, birth_date: e.target.value }))}
                          className="h-7 text-sm w-36"
                        />
                      ) : (
                        b.birth_date ? b.birth_date.split('-').reverse().join('.') : '-'
                      )}
                    </TableCell>
                    <TableCell>{roleLabels[b.role] || b.role}</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {editingId === b.id ? (
                          <>
                            <Button variant="ghost" size="icon" aria-label={`${b.name} değişikliklerini kaydet`} onClick={() => handleUpdate(b.id)}>
                              <Check className="w-4 h-4 text-green-600" />
                            </Button>
                            <Button variant="ghost" size="icon" aria-label={`${b.name} düzenlemesini iptal et`} onClick={() => setEditingId(null)}>
                              <X className="w-4 h-4 text-slate-400" />
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button variant="ghost" size="icon" aria-label={`${b.name} kaydını düzenle`} onClick={() => { setEditingId(b.id); setEditForm({ name: b.name, birth_date: b.birth_date }); }}>
                              <Pencil className="w-4 h-4 text-slate-500" />
                            </Button>
                            <Button variant="ghost" size="icon" aria-label={`${b.name} kaydını sil`} onClick={() => deleteMutation.mutate(b)}>
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          </>
                        )}
                      </div>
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
