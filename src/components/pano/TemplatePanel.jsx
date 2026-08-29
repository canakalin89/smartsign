import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Images,
  LayoutDashboard,
  Landmark,
  Megaphone,
  Monitor,
  Timer,
  X,
} from 'lucide-react';
import { TEMPLATES } from './layoutTemplates';

const WIDGET_LABELS = {
  calendar: 'Belirli Günler',
  ataturk: 'Atatürk',
  duty: 'Nöbet',
  announcements: 'Duyurular',
  birthday: 'Doğum Günleri',
  slideshow: 'Slayt',
  countdown: 'Geri Sayım',
  lessontimer: 'Ders Saati',
  news: 'Haberler',
};

const WIDGET_SHORT_LABELS = {
  calendar: 'Günler',
  ataturk: 'Atatürk',
  duty: 'Nöbet',
  announcements: 'Duyuru',
  birthday: 'Doğum',
  slideshow: 'Slayt',
  countdown: 'Sayaç',
  lessontimer: 'Ders',
  news: 'Haber',
};

const TEMPLATE_ICONS = {
  daily: LayoutDashboard,
  announcement: Megaphone,
  assembly: Landmark,
  exam: Timer,
  corridor: Monitor,
  media: Images,
};

const PREVIEW_COLORS = {
  calendar: '#60a5fa',
  ataturk: '#b91c1c',
  duty: '#2563eb',
  announcements: '#f97316',
  birthday: '#f59e0b',
  slideshow: '#475569',
  countdown: '#ea580c',
  lessontimer: '#8b5cf6',
  news: '#0f172a',
};

function getLargestWidget(layout) {
  return layout.reduce((largest, item) => (
    item.w * item.h > largest.w * largest.h ? item : largest
  ), layout[0]);
}

function TemplatePreview({ layout }) {
  return (
    <div
      aria-hidden="true"
      className="relative aspect-[6/5] overflow-hidden rounded-lg border border-slate-200 bg-slate-100"
    >
      {layout.map(item => (
        <div
          key={item.i}
          className="absolute overflow-hidden rounded-[3px] border border-white/80 px-1 py-0.5 text-[8px] font-bold leading-none text-white shadow-sm sm:text-[9px]"
          style={{
            left: `calc(${(item.x / 24) * 100}% + 2px)`,
            top: `calc(${(item.y / 20) * 100}% + 2px)`,
            width: `calc(${(item.w / 24) * 100}% - 4px)`,
            height: `calc(${(item.h / 20) * 100}% - 4px)`,
            backgroundColor: PREVIEW_COLORS[item.i] || '#64748b',
          }}
        >
          <span className="block truncate">{WIDGET_SHORT_LABELS[item.i] || item.i}</span>
        </div>
      ))}
    </div>
  );
}

function TemplateCard({ template, selected, onSelect }) {
  const Icon = TEMPLATE_ICONS[template.icon] || LayoutDashboard;
  const largest = getLargestWidget(template.layout);

  return (
    <button
      type="button"
      onClick={() => onSelect(template.id)}
      aria-pressed={selected}
      className={`group relative rounded-2xl border-2 p-3 text-left transition-all hover:-translate-y-0.5 hover:shadow-lg sm:p-4 ${
        selected
          ? 'border-blue-500 bg-blue-50/70 shadow-md'
          : 'border-slate-200 bg-white hover:border-blue-300'
      }`}
    >
      {selected && (
        <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-white shadow-sm">
          <Check className="h-4 w-4" />
        </span>
      )}
      <div className="mb-3 flex items-start gap-2.5 pr-8">
        <span className={`rounded-xl p-2 ${selected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 group-hover:bg-blue-100 group-hover:text-blue-700'}`}>
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{template.usage}</div>
          <div className="mt-0.5 font-bold text-slate-800">{template.label}</div>
        </div>
      </div>
      <TemplatePreview layout={template.layout} />
      <p className="mt-3 min-h-10 text-xs leading-5 text-slate-500">{template.description}</p>
      <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
        <span className="rounded-full bg-slate-100 px-2 py-1 font-semibold">{template.layout.length} widget</span>
        <span className="rounded-full bg-slate-100 px-2 py-1">Ana alan: {WIDGET_LABELS[largest.i]}</span>
      </div>
    </button>
  );
}

export default function TemplatePanel({ currentTemplateId, onApply, onClose }) {
  const [selectedId, setSelectedId] = useState(() => (
    TEMPLATES.some(template => template.id === currentTemplateId)
      ? currentTemplateId
      : TEMPLATES[0].id
  ));
  const selectedTemplate = TEMPLATES.find(template => template.id === selectedId) || TEMPLATES[0];

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[200] flex items-center justify-center p-3 sm:p-5"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={onClose} />

        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="template-panel-title"
          className="relative z-10 flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <header className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-7">
            <div>
              <h2 id="template-panel-title" className="text-lg font-bold text-slate-800 sm:text-xl">Hazır Pano Düzenleri</h2>
              <p className="mt-0.5 text-xs text-slate-400 sm:text-sm">Bir düzeni seçin, önizleyin ve onaylayarak uygulayın.</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-2 transition-colors hover:bg-slate-100"
              aria-label="Şablon panelini kapat"
            >
              <X className="h-5 w-5 text-slate-500" />
            </button>
          </header>

          <div className="min-h-0 overflow-y-auto p-4 sm:p-7">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {TEMPLATES.map(template => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  selected={template.id === selectedId}
                  onSelect={setSelectedId}
                />
              ))}
            </div>
          </div>

          <footer className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <div className="text-xs text-slate-500 sm:text-sm">
              Seçilen düzen: <span className="font-bold text-slate-800">{selectedTemplate.label}</span>
              <span className="ml-1 hidden text-slate-400 sm:inline">· Uyguladıktan sonra geri alabilirsiniz.</span>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-200"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={() => { onApply(selectedTemplate); onClose(); }}
                className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white shadow-sm transition-colors hover:bg-blue-700"
              >
                Bu Düzeni Uygula
              </button>
            </div>
          </footer>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
