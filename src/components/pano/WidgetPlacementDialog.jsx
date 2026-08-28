import React, { useState } from 'react';
import { ArrowLeftRight, Columns2, Rows2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { GRID_COLS, GRID_ROWS, planWidgetPlacement } from '@/lib/widgetPlacement';

const MODES = [
  { id: 'replace', label: 'Yerine koy', Icon: ArrowLeftRight },
  { id: 'columns', label: 'Yan yana paylaş', Icon: Columns2 },
  { id: 'rows', label: 'Alt alta paylaş', Icon: Rows2 },
];

export default function WidgetPlacementDialog({ layout, widgetKey, getLabel, onConfirm, onCancel, error }) {
  const [targetKey, setTargetKey] = useState(null);
  const [mode, setMode] = useState('replace');
  const plan = planWidgetPlacement(layout, widgetKey, mode, targetKey);
  const preview = plan.ok ? plan.layout : layout;
  const target = layout.find(item => item.i === targetKey);

  return (
    <Dialog open onOpenChange={open => { if (!open) onCancel(); }}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-background text-foreground"
        onContextMenu={event => event.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Yeni widget için alan seç</DialogTitle>
          <DialogDescription>
            {getLabel(widgetKey)} için uygun boşluk bulunamadı. Bir kutuyu seçip yerini kullanabilir veya alanını paylaşabilirsin.
            Onaylayana kadar panon değişmez.
          </DialogDescription>
        </DialogHeader>

        <div>
          <p className="font-semibold text-sm mb-2">1. Kullanılacak kutu</p>
          <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto" aria-label="Mevcut widget’lar">
            {layout.map(item => (
              <Button key={item.i} variant={targetKey === item.i ? 'default' : 'outline'} size="sm"
                aria-pressed={targetKey === item.i} onClick={() => setTargetKey(item.i)}>
                {getLabel(item.i)} <span className="opacity-60">{item.w}×{item.h}</span>
              </Button>
            ))}
          </div>
        </div>

        <div>
          <p className="font-semibold text-sm mb-2">2. Yerleştirme biçimi</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {MODES.map(({ id, label, Icon }) => {
              const option = planWidgetPlacement(layout, widgetKey, id, targetKey);
              return (
                <div key={id}>
                  <Button className="w-full" variant={mode === id ? 'default' : 'outline'}
                    disabled={!option.ok} aria-pressed={mode === id} onClick={() => setMode(id)}>
                    <Icon className="w-4 h-4" />{label}
                  </Button>
                  {target && !option.ok && <p className="text-xs text-muted-foreground mt-1">{option.reason}</p>}
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <p className="font-semibold text-sm mb-2">Yerleşim önizlemesi</p>
          <div className="relative rounded-lg border bg-muted overflow-hidden" style={{ aspectRatio: '16 / 7' }} aria-label="Yerleşim önizlemesi">
            {preview.map(item => (
              <div key={item.i} data-preview-widget={item.i}
                className={`absolute flex items-center justify-center text-center text-xs font-semibold border-2 rounded p-1 overflow-hidden ${item.i === widgetKey ? 'bg-primary text-primary-foreground border-primary' : item.i === targetKey ? 'bg-accent text-accent-foreground border-primary' : 'bg-background text-muted-foreground border-muted'}`}
                style={{ left: `${item.x / GRID_COLS * 100}%`, top: `${item.y / GRID_ROWS * 100}%`,
                  width: `${item.w / GRID_COLS * 100}%`, height: `${item.h / GRID_ROWS * 100}%` }}>
                <span>{getLabel(item.i)}{item.i === widgetKey && <span className="block text-[10px]">Yeni widget</span>}</span>
              </div>
            ))}
          </div>
          <p className="text-sm text-muted-foreground mt-2" aria-live="polite">
            {!target ? 'Önizlemek için yukarıdan bir kutu seç.' : !plan.ok ? plan.reason
              : mode === 'replace'
              ? `${getLabel(targetKey)} panodan kaldırılacak; içeriği silinmeyecek. ${getLabel(widgetKey)} aynı konum ve ölçüyü kullanacak.`
              : `Yalnızca ${getLabel(targetKey)} kutusu ikiye bölünecek. Diğer kutular aynı kalacak.`}
          </p>
        </div>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>Vazgeç</Button>
          <Button disabled={!plan.ok} onClick={() => onConfirm(mode, targetKey)}>Onayla ve ekle</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
