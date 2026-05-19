import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check } from 'lucide-react';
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

export default function TemplatePanel({ currentTemplateId, onApply, onClose }) {
  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[200] flex items-center justify-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Backdrop */}
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

        {/* Panel */}
        <motion.div
          className="relative z-10 bg-white rounded-2xl shadow-2xl w-full max-w-2xl mx-4 overflow-hidden"
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.92, opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Hazır Şablonlar</h2>
              <p className="text-xs text-slate-400 mt-0.5">Tek tıkla tüm ekran düzenini değiştir</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
              <X className="w-5 h-5 text-slate-500" />
            </button>
          </div>

          {/* Templates grid */}
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[72vh] overflow-y-auto">
            {TEMPLATES.map((t) => {
              const isActive = t.id === currentTemplateId;
              const widgetKeys = t.layout.map(l => l.i);

              return (
                <button
                  key={t.id}
                  onClick={() => { onApply(t); onClose(); }}
                  className={`relative text-left rounded-xl border-2 p-4 transition-all hover:shadow-md ${
                    isActive
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-slate-200 bg-slate-50 hover:border-blue-300 hover:bg-blue-50/40'
                  }`}
                >
                  {isActive && (
                    <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  )}
                  <div className="text-3xl mb-2">{t.icon}</div>
                  <div className="font-bold text-slate-800 text-sm">{t.label}</div>
                  <div className="text-xs text-slate-500 mt-0.5 mb-3">{t.description}</div>
                  <div className="flex flex-wrap gap-1">
                    {widgetKeys.map(k => (
                      <span key={k} className="text-xs bg-white border border-slate-200 text-slate-600 px-2 py-0.5 rounded-full">
                        {WIDGET_LABELS[k] || k}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
