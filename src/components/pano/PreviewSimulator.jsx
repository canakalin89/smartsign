import React, { useState } from 'react';
import { Eye, X, Monitor, Tv } from 'lucide-react';

const PRESETS = [
  { label: 'FHD', desc: '1080p · 2 metre', width: 1920, height: 1080, distance: 2 },
  { label: '2K',  desc: '1440p · 3 metre', width: 2560, height: 1440, distance: 3 },
  { label: '4K',  desc: '2160p · 5 metre', width: 3840, height: 2160, distance: 5 },
  { label: '8K',  desc: '4320p · 8 metre', width: 7680, height: 4320, distance: 8 },
];

// Simulates visual angle blur: farther away = smaller apparent size
// We scale down font/elements to simulate distance
const DISTANCE_SCALES = { 2: 1.0, 3: 0.72, 5: 0.48, 8: 0.32 };

export default function PreviewSimulator({ onSimulate, active }) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  const apply = (preset) => {
    setSelected(preset);
    onSimulate(preset);
    setOpen(false);
  };

  const reset = () => {
    setSelected(null);
    onSimulate(null);
  };

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(o => !o)}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all border ${
          active
            ? 'bg-violet-600 text-white border-violet-500'
            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
        }`}
        title="Uzaklık Simülasyonu"
      >
        <Eye className="w-4 h-4" />
        {active ? `${selected?.label} · ${selected?.distance}m` : 'Önizleme'}
      </button>

      {/* Panel */}
      {open && (
        <div className="absolute top-full right-0 mt-2 z-50 bg-white border border-slate-200 rounded-2xl shadow-2xl p-4 w-72" onClick={e => e.stopPropagation()}>
          <div className="flex items-center justify-between mb-3">
            <p className="font-bold text-slate-800 text-sm">Uzaklık & Çözünürlük Simülasyonu</p>
            <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
          </div>

          <p className="text-xs text-slate-500 mb-3">Seçilen ekran çözünürlüğünde verilen uzaklıktan görsel boyut simülasyonu yapar.</p>

          <div className="space-y-2">
            {PRESETS.map(preset => (
              <button
                key={preset.label}
                onClick={() => apply(preset)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-sm transition-all ${
                  selected?.label === preset.label
                    ? 'bg-violet-50 border-violet-300 text-violet-700'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {preset.width >= 3840 ? <Tv className="w-4 h-4" /> : <Monitor className="w-4 h-4" />}
                  <div className="text-left">
                    <p className="font-bold">{preset.label}</p>
                    <p className="text-xs opacity-70">{preset.desc}</p>
                  </div>
                </div>
                <div className="text-right text-xs opacity-60">
                  <p>{preset.width}×{preset.height}</p>
                  <p>~{Math.round(DISTANCE_SCALES[preset.distance] * 100)}% boyut</p>
                </div>
              </button>
            ))}
          </div>

          {selected && (
            <button
              onClick={reset}
              className="w-full mt-3 py-2 text-xs text-slate-500 hover:text-slate-700 border border-dashed border-slate-200 rounded-xl transition-colors"
            >
              Simülasyonu Sıfırla
            </button>
          )}
        </div>
      )}
    </>
  );
}