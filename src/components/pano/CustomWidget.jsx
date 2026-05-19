import React, { useRef, useEffect, useMemo } from 'react';
import DOMPurify from 'dompurify';
import { useContainerScale } from '@/hooks/useContainerScale.jsx';

// İzin verilen tag/attribute seti — iframe + temel rich-text + medya
const SANITIZE_CONFIG = {
  ADD_TAGS: ['iframe'],
  ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder', 'loading', 'sandbox', 'referrerpolicy', 'target', 'rel'],
  // javascript:, data:text/html gibi protokoller dahili olarak DOMPurify tarafından bloklanır
  ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto|tel):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i,
};

export default function CustomWidget({ module, editMode }) {
  const { ref, width, height } = useContainerScale();
  const containerRef = useRef(null);

  const sanitizedHtml = useMemo(
    () => DOMPurify.sanitize(module?.html || '', SANITIZE_CONFIG),
    [module?.html]
  );

  useEffect(() => {
    if (!containerRef.current) return;
    const iframes = containerRef.current.querySelectorAll('iframe');
    iframes.forEach(iframe => {
      iframe.style.pointerEvents = editMode ? 'none' : 'auto';
      // Güvenlik: her iframe için sandbox zorunlu (gelen HTML eksik olsa bile)
      if (!iframe.hasAttribute('sandbox')) {
        iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-presentation');
      }
    });
  }, [editMode, module?.id, sanitizedHtml]);

  if (!module) {
    return (
      <div ref={ref} className="w-full h-full flex items-center justify-center bg-slate-100">
        <p className="text-slate-400 text-xs">Modül bulunamadı</p>
      </div>
    );
  }

  const bgColor = module.bg_color || '#ffffff';
  const textColor = module.text_color || '#1e293b';
  const safeWidth = width || 260;
  const safeHeight = height || 180;
  const isCompact = safeWidth < 240 || safeHeight < 150;
  const titleFont = Math.max(10, Math.min(15, Math.round(Math.min(safeWidth * 0.04, safeHeight * 0.1))));
  const contentFont = Math.max(12, Math.min(20, Math.round(Math.min(safeWidth * 0.045, safeHeight * 0.12))));
  const configuredPadding = module.padding ?? 16;
  const padding = Math.max(6, Math.min(configuredPadding, Math.round(Math.min(safeWidth, safeHeight) * 0.1)));

  return (
    <div ref={ref} className="w-full h-full flex flex-col overflow-hidden">
      {module.title && (
        <div
          className="flex-shrink-0 border-b font-black"
          style={{
            background: bgColor,
            color: textColor,
            borderColor: 'rgba(0,0,0,0.08)',
            fontSize: titleFont,
            lineHeight: 1.12,
            padding: `${Math.max(4, Math.round(padding * 0.45))}px ${Math.max(8, Math.round(padding * 0.75))}px`,
            overflowWrap: 'anywhere',
          }}
        >
          {module.title}
        </div>
      )}
      <div
        ref={containerRef}
        className="custom-widget-content flex-1 overflow-auto"
        style={{
          background: bgColor,
          color: textColor,
          padding: `${padding}px`,
          fontSize: contentFont,
          lineHeight: isCompact ? 1.2 : 1.28,
        }}
        dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
      />
    </div>
  );
}
