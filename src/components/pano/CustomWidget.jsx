import React, { useRef, useEffect } from 'react';

export default function CustomWidget({ module, editMode }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const iframes = containerRef.current.querySelectorAll('iframe');
    iframes.forEach(iframe => {
      iframe.style.pointerEvents = editMode ? 'none' : 'auto';
    });
  }, [editMode, module?.id]);

  if (!module) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-100">
        <p className="text-slate-400 text-xs">Modül bulunamadı</p>
      </div>
    );
  }

  const bgColor = module.bg_color || '#ffffff';
  const textColor = module.text_color || '#1e293b';
  const padding = module.padding ?? 16;

  return (
    <div className="w-full h-full flex flex-col overflow-hidden">
      {/* Başlık */}
      {module.title && (
        <div
          className="flex-shrink-0 px-3 py-1.5 text-xs font-bold truncate border-b"
          style={{
            background: bgColor,
            color: textColor,
            borderColor: 'rgba(0,0,0,0.08)',
          }}
        >
          {module.title}
        </div>
      )}
      {/* İçerik */}
      <div
        ref={containerRef}
        className="flex-1 overflow-auto"
        style={{
          background: bgColor,
          color: textColor,
          padding: `${padding}px`,
        }}
        dangerouslySetInnerHTML={{ __html: module.html || '' }}
      />
    </div>
  );
}
