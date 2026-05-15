import React, { useRef, useEffect } from 'react';

export default function CustomWidget({ customModules, editMode }) {
  const containerRef = useRef(null);
  const modules = customModules?.filter(m => m.is_widget) || [];

  useEffect(() => {
    if (!containerRef.current) return;
    const iframes = containerRef.current.querySelectorAll('iframe');
    iframes.forEach(iframe => {
      iframe.style.pointerEvents = editMode ? 'none' : 'auto';
    });
  }, [editMode, modules]);

  if (modules.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-900">
        <p className="text-slate-400 text-xs text-center px-4">
          Özel modül bulunmuyor<br />
          <span className="opacity-60">Ayarlar &gt; Özel Modüller'den ekleyin</span>
        </p>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="w-full h-full overflow-auto bg-white">
      {modules.map(module => (
        <div
          key={module.id}
          className="w-full"
          dangerouslySetInnerHTML={{ __html: module.html || '' }}
        />
      ))}
    </div>
  );
}
