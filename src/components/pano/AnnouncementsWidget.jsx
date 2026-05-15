import React, { useState, useLayoutEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useContainerScale } from '@/hooks/useContainerScale.jsx';

export default function AnnouncementsWidget({ announcements }) {
  const { ref, px } = useContainerScale();
  const contentRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const active = announcements?.filter(a => a.is_active !== false) || [];

  useLayoutEffect(() => {
    if (active.length === 0) return;

    const element = contentRef.current;
    if (!element) return;

    let isMounted = true;
    let scrollPos = 0;
    let scrollInterval = null;
    let nextTimer = null;

    const startScroll = () => {
      element.scrollTop = 0;
      const isOverflow = element.scrollHeight > element.clientHeight;

      if (isOverflow) {
        scrollPos = 0;
        scrollInterval = setInterval(() => {
          if (!isMounted) return;
          scrollPos += 2;
          element.scrollTop = scrollPos;

          if (scrollPos >= element.scrollHeight - element.clientHeight) {
            clearInterval(scrollInterval);
            nextTimer = setTimeout(() => {
              if (isMounted) setCurrentIndex(prev => (prev + 1) % active.length);
            }, 5000);
          }
        }, 50);
      } else {
        nextTimer = setTimeout(() => {
          if (isMounted) setCurrentIndex(prev => (prev + 1) % active.length);
        }, 5000);
      }
    };

    const timer = setTimeout(startScroll, 100);

    return () => {
      isMounted = false;
      clearTimeout(timer);
      clearInterval(scrollInterval);
      clearTimeout(nextTimer);
    };
  }, [currentIndex, active.length]);

  if (active.length === 0) return <div ref={ref} className="w-full h-full" />;

  const current = active[currentIndex];

  return (
    <div ref={ref} className="w-full h-full flex flex-col overflow-hidden" style={{ padding: px(16) }}>
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="flex-1 flex flex-col overflow-hidden"
        >
          <div
            ref={contentRef}
            className="w-full text-slate-700 leading-relaxed overflow-y-auto"
            style={{ fontSize: px(18) }}
          >
            {current?.content}
          </div>
        </motion.div>
      </AnimatePresence>

      {active.length > 1 && (
        <div className="flex gap-1 flex-shrink-0 mt-4">
          {active.map((_, i) => (
            <div key={i} className={`h-1 flex-1 transition-all duration-500 ${i === currentIndex ? 'bg-slate-500' : 'bg-slate-200'}`} />
          ))}
        </div>
      )}
    </div>
  );
}