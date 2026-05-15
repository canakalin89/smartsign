import React, { useState, useEffect, useRef } from 'react';

export default function MarqueeBar({
  text,
  speed = 5,
  bgColor = '#1e3a5f',
  textColor = 'rgba(255,255,255,0.85)',
  paddingY = 16,
  fontSize = 16,
}) {
  const lines = (text || '').split('\n').map(l => l.trim()).filter(Boolean);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [running, setRunning] = useState(true);
  const containerRef = useRef(null);

  const duration = Math.max(10, 60 - speed * 5);

  const handleAnimationEnd = () => {
    setRunning(false);
    setTimeout(() => {
      setCurrentIndex(prev => (prev + 1) % lines.length);
    }, 300);
  };

  useEffect(() => {
    setRunning(true);
  }, [currentIndex]);

  if (lines.length === 0) return null;

  return (
    <div
      className="overflow-hidden relative flex-shrink-0"
      style={{
        background: bgColor,
        paddingTop: paddingY,
        paddingBottom: paddingY,
        clipPath: 'inset(0)',
      }}
    >
      <div className="absolute inset-0 z-0" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }} />
      <div
        ref={containerRef}
        key={currentIndex}
        className="whitespace-nowrap relative z-0"
        style={{
          animation: running ? `marquee-once ${duration}s linear 1` : 'none',
        }}
        onAnimationEnd={handleAnimationEnd}
      >
        <span
          className="font-heading font-black tracking-widest uppercase px-12"
          style={{ color: textColor, fontSize }}
        >
          {lines[currentIndex]}
        </span>
      </div>

      <style>{`
        @keyframes marquee-once {
          0%   { transform: translateX(100vw); }
          100% { transform: translateX(-100%); }
        }
      `}</style>
    </div>
  );
}
