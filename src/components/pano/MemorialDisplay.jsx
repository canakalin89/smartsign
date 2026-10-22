import { useState, useSyncExternalStore } from 'react';
import { isMemorialDay, subscribeMemorialDay } from '../../lib/memorialDay.js';
import { reportWarning } from '../../lib/logger.js';

export function MemorialScreen() {
  const [menu, setMenu] = useState(null);
  const closeMenu = () => setMenu(null);
  const toggleFullscreen = async () => {
    closeMenu();
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch (error) {
      reportWarning('[display] anma ekranında tam ekran açılamadı', error);
    }
  };

  return (
    <main
      aria-label="10 Kasım Atatürk'ü Anma"
      className="fixed inset-0 z-[150] h-screen w-screen overflow-hidden"
      style={{ background: '#f2f2f2', filter: 'grayscale(1)' }}
      onClick={closeMenu}
      onKeyDown={event => { if (event.key === 'Escape') closeMenu(); }}
      onContextMenu={event => { event.preventDefault(); setMenu({ x: event.clientX, y: event.clientY }); }}
    >
      <img
        src="/10-kasim-anma.png"
        alt="10 Kasım. Saygı, özlem ve minnetle anıyoruz. Mustafa Kemal Atatürk. Sonsuzluk."
        className="h-full w-full object-contain"
        width="1672"
        height="941"
        draggable={false}
      />
      {menu && (
        <div
          aria-label="Pano menüsü"
          className="fixed z-50 bg-white border border-neutral-300 rounded-xl shadow-lg p-1 text-sm text-neutral-800"
          style={{ left: Math.max(0, Math.min(menu.x, window.innerWidth - 200)), top: Math.max(0, Math.min(menu.y, window.innerHeight - 110)), width: 200 }}
          onClick={event => event.stopPropagation()}
        >
          <button type="button" className="block w-full rounded-lg px-4 py-3 text-left hover:bg-neutral-100 focus-visible:bg-neutral-100" onClick={toggleFullscreen}>
            {document.fullscreenElement ? 'Tam Ekrandan Çık' : 'Tam Ekran'}
          </button>
          <a href="/settings" className="block rounded-lg px-4 py-3 hover:bg-neutral-100 focus-visible:bg-neutral-100">Ayarlar</a>
        </div>
      )}
    </main>
  );
}

export default function MemorialDisplay({ children }) {
  const memorial = useSyncExternalStore(subscribeMemorialDay, isMemorialDay, isMemorialDay);
  // Görünmez bırakmak yerine kaldır: video, ses ve widget zamanlayıcıları da durur.
  return memorial ? <MemorialScreen /> : children;
}
