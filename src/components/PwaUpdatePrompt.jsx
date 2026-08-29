import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { reportWarning } from '@/lib/logger';
import {
  PWA_AUTO_UPDATE_HOUR,
  PWA_UPDATE_CHECK_INTERVAL_MS,
  pwaAutoUpdateDelay,
} from '@/lib/pwaUpdate';

export function PwaUpdatePromptView({ visible, updating, error, onUpdate, onDismiss }) {
  if (!visible) return null;

  return (
    <section
      role="status"
      aria-live="polite"
      className="fixed right-4 z-[100] w-[min(24rem,calc(100vw-2rem))] rounded-2xl border border-blue-200 bg-white p-4 text-slate-900 shadow-2xl"
      style={{ bottom: 'max(1rem, env(safe-area-inset-bottom))' }}
    >
      <button
        type="button"
        onClick={onDismiss}
        className="absolute right-2 top-2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        aria-label={`Bildirimi kapat; gece ${String(PWA_AUTO_UPDATE_HOUR).padStart(2, '0')}.00'te otomatik güncellenecek`}
      >
        <X className="h-4 w-4" />
      </button>
      <div className="flex items-start gap-3 pr-6">
        <div className="rounded-xl bg-blue-100 p-2 text-blue-700">
          <RefreshCw className={`h-5 w-5 ${updating ? 'animate-spin' : ''}`} />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="font-bold">Yeni PikselPano sürümü hazır</h2>
          <p className="mt-1 text-sm leading-5 text-slate-600">
            Şimdi güncelleyebilirsiniz. İşlem yapılmazsa ekran gece{' '}
            {String(PWA_AUTO_UPDATE_HOUR).padStart(2, '0')}.00&apos;te otomatik yenilenir.
          </p>
          {error && <p className="mt-2 text-sm font-semibold text-red-600">{error}</p>}
          <button
            type="button"
            onClick={onUpdate}
            disabled={updating}
            className="mt-3 rounded-lg bg-blue-600 px-3 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-70"
          >
            {updating ? 'Güncelleniyor…' : 'Şimdi Güncelle'}
          </button>
        </div>
      </div>
    </section>
  );
}

export default function PwaUpdatePrompt() {
  const [registration, setRegistration] = useState(null);
  const [dismissed, setDismissed] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');

  const handleRegistered = useCallback((_, nextRegistration) => {
    setRegistration(nextRegistration || null);
  }, []);

  const handleRegisterError = useCallback((nextError) => {
    reportWarning('[pwa] service worker kaydedilemedi', nextError);
  }, []);

  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    immediate: true,
    onRegisteredSW: handleRegistered,
    onRegisterError: handleRegisterError,
  });

  const applyUpdate = useCallback(async () => {
    if (updating) return;
    setUpdating(true);
    setError('');
    try {
      await updateServiceWorker();
    } catch (nextError) {
      reportWarning('[pwa] yeni sürüm uygulanamadı', nextError);
      setError('Güncelleme uygulanamadı. Bağlantıyı kontrol edip yeniden deneyin.');
      setDismissed(false);
      setUpdating(false);
    }
  }, [updateServiceWorker, updating]);

  useEffect(() => {
    if (!registration) return undefined;
    const timer = window.setInterval(() => {
      if (!window.navigator.onLine) return;
      registration.update().catch(error => {
        reportWarning('[pwa] saatlik güncelleme kontrolü başarısız', error);
      });
    }, PWA_UPDATE_CHECK_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [registration]);

  useEffect(() => {
    if (!needRefresh) return undefined;
    const timer = window.setTimeout(() => {
      applyUpdate();
    }, pwaAutoUpdateDelay());
    return () => window.clearTimeout(timer);
  }, [applyUpdate, needRefresh]);

  return (
    <PwaUpdatePromptView
      visible={needRefresh && !dismissed}
      updating={updating}
      error={error}
      onUpdate={applyUpdate}
      onDismiss={() => setDismissed(true)}
    />
  );
}
