import React from 'react';
import { Save } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function SettingsSaveBar({ dirty, saving, onSave, label = 'Değişiklikleri Kaydet' }) {
  if (!dirty) return null;
  return (
    <div className="sticky bottom-4 z-40 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-white/95 px-4 py-3 shadow-xl backdrop-blur" role="status">
      <p className="text-sm font-medium text-slate-700">Kaydedilmemiş değişiklikler var</p>
      <Button onClick={onSave} disabled={saving}>
        <Save className="mr-2 h-4 w-4" /> {saving ? 'Kaydediliyor...' : label}
      </Button>
    </div>
  );
}
