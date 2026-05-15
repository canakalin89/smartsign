import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

const DAYS = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

export default function ScheduleSettings() {
  const queryClient = useQueryClient();
  const [filterDay, setFilterDay] = useState('Pazartesi');
  const [newClass, setNewClass] = useState('');
  const [newLessons, setNewLessons] = useState('');

  const { data: schedules, isLoading } = useQuery({
    queryKey: ['schedules'],
    queryFn: () => base44.entities.ClassSchedule.list(),
    initialData: [],
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.ClassSchedule.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedules'] });
      setNewClass('');
      setNewLessons('');
      toast.success('Ders programı eklendi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.ClassSchedule.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedules'] });
      toast.success('Silindi');
    },
  });

  const handleAdd = () => {
    if (!newClass || !newLessons) {
      toast.error('Sınıf adı ve dersler zorunludur');
      return;
    }
    const lessons = newLessons.split(',').map((s, i) => ({
      lesson_number: i + 1,
      subject: s.trim(),
    })).filter(l => l.subject);

    createMutation.mutate({
      class_name: newClass,
      day_of_week: filterDay,
      lessons,
    });
  };

  const filtered = schedules.filter(s => s.day_of_week === filterDay);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-heading font-bold">Ders Programı</h2>
        <p className="text-sm text-muted-foreground mt-1">Sınıfların günlük ders programını yönetin</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Yeni Ders Programı Ekle</CardTitle>
          <CardDescription>Dersleri virgülle ayırarak yazın (örn: MAT, FİZ, KİM, BİY)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3 items-end flex-wrap">
            <div className="w-36 space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Gün</label>
              <Select value={filterDay} onValueChange={setFilterDay}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {DAYS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="w-32 space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Sınıf</label>
              <Input
                value={newClass}
                onChange={e => setNewClass(e.target.value)}
                placeholder="Örn: 9-A"
              />
            </div>
            <div className="flex-1 space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Dersler (virgülle ayırın)</label>
              <Input
                value={newLessons}
                onChange={e => setNewLessons(e.target.value)}
                placeholder="MAT, FİZ, KİM, BİY, TÜR, İNG, TAR, COĞ"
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
          <CardTitle>{filterDay} - Ders Programı</CardTitle>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">Bu gün için ders programı yok</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-24">Sınıf</TableHead>
                  <TableHead>Dersler</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map(s => (
                  <TableRow key={s.id}>
                    <TableCell className="font-bold">{s.class_name}</TableCell>
                    <TableCell>
                      <div className="flex gap-1 flex-wrap">
                        {s.lessons?.map((l, i) => (
                          <span key={i} className="px-2 py-0.5 bg-primary/10 text-primary rounded text-xs font-mono">
                            {l.lesson_number}. {l.subject}
                          </span>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(s.id)}>
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}