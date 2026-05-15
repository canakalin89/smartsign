import { useState, useEffect, createContext, useContext } from 'react';

const BASE_WIDTH = 1920;
const BASE_HEIGHT = 1080;

export const ScaleContext = createContext(null);

export function useScale() {
  const override = useContext(ScaleContext);

  const [naturalScale, setNaturalScale] = useState(() => {
    const sw = window.screen.width || window.innerWidth;
    const sh = window.screen.height || window.innerHeight;
    return Math.min(sw / BASE_WIDTH, sh / BASE_HEIGHT);
  });

  useEffect(() => {
    const update = () => {
      const sw = window.screen.width || window.innerWidth;
      const sh = window.screen.height || window.innerHeight;
      setNaturalScale(Math.min(sw / BASE_WIDTH, sh / BASE_HEIGHT));
    };
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const raw = override !== null ? override : naturalScale;
  const s = Math.min(2.5, Math.max(0.5, raw));

  return {
    scale: s,
    px: (base) => `${Math.round(base * s)}px`,
    factor: s,
  };
}

export function ScaleProvider({ children, simulatedScale }) {
  return (
    <ScaleContext.Provider value={simulatedScale}>
      {children}
    </ScaleContext.Provider>
  );
}