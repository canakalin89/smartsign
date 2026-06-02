import { useEffect, useRef, useState } from 'react';
import { reportWarning } from '@/lib/logger';

const OFFLINE_SEEN_KEY = 'pikselpano_offline_seen';
const OFFLINE_STARTED_KEY = 'pikselpano_offline_started_at';
const LAST_RELOAD_KEY = 'pikselpano_last_online_reload_at';
const RECOVERY_STATE_KEY = 'pikselpano_network_recovery_state';
const DEFAULT_MIN_OFFLINE_MS = 5000;
const DEFAULT_ONLINE_SETTLE_MS = 3000;
const DEFAULT_STABILITY_CHECK_MS = 2000;
const DEFAULT_PROBE_TIMEOUT_MS = 5000;
const ADAPTIVE_COOLDOWNS_MS = [60000, 120000, 300000, 600000];
const STABLE_RESET_MS = 20 * 60 * 1000;
const LONG_OFFLINE_MS = 10 * 60 * 1000;
const LONG_OFFLINE_COOLDOWN_MS = 30000;
const CONNECTIVITY_URLS = [
  'https://www.gstatic.com/generate_204',
  '/favicon.png',
];

function readRecoveryState(now = Date.now()) {
  try {
    const parsed = JSON.parse(localStorage.getItem(RECOVERY_STATE_KEY) || '{}');
    const level = Number.isFinite(parsed.level) ? parsed.level : 0;
    const lastRecoveryAt = Number.isFinite(parsed.lastRecoveryAt) ? parsed.lastRecoveryAt : 0;

    if (!lastRecoveryAt || now - lastRecoveryAt > STABLE_RESET_MS) {
      return { level: 0, lastRecoveryAt: 0 };
    }

    return {
      level: Math.min(Math.max(level, 0), ADAPTIVE_COOLDOWNS_MS.length - 1),
      lastRecoveryAt,
    };
  } catch (error) {
    reportWarning('[network-recovery] kurtarma durumu okunamadı', error);
    return { level: 0, lastRecoveryAt: 0 };
  }
}

function writeRecoveryState(state) {
  try {
    localStorage.setItem(RECOVERY_STATE_KEY, JSON.stringify(state));
  } catch (error) {
    reportWarning('[network-recovery] kurtarma durumu yazılamadı', error);
  }
}

function readLastReloadAt() {
  try {
    const localValue = Number(localStorage.getItem(LAST_RELOAD_KEY) || 0);
    const sessionValue = Number(sessionStorage.getItem(LAST_RELOAD_KEY) || 0);
    return Math.max(localValue, sessionValue);
  } catch (error) {
    reportWarning('[network-recovery] son yenileme zamanı okunamadı', error);
    return 0;
  }
}

function writeLastReloadAt(now) {
  try {
    localStorage.setItem(LAST_RELOAD_KEY, String(now));
    sessionStorage.setItem(LAST_RELOAD_KEY, String(now));
  } catch (error) {
    reportWarning('[network-recovery] son yenileme zamanı yazılamadı', error);
  }
}

function getCooldownMs(level, offlineDuration) {
  if (offlineDuration >= LONG_OFFLINE_MS) {
    return LONG_OFFLINE_COOLDOWN_MS;
  }

  return ADAPTIVE_COOLDOWNS_MS[Math.min(level, ADAPTIVE_COOLDOWNS_MS.length - 1)];
}

function getNextLevel(state, offlineDuration) {
  if (offlineDuration >= LONG_OFFLINE_MS) {
    return 0;
  }

  return Math.min(state.level + 1, ADAPTIVE_COOLDOWNS_MS.length - 1);
}

async function fetchWithTimeout(url, timeoutMs) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  const isExternal = url.startsWith('http');

  try {
    await fetch(`${url}${url.includes('?') ? '&' : '?'}online_check=${Date.now()}`, {
      cache: 'no-store',
      mode: isExternal ? 'no-cors' : 'same-origin',
      signal: controller.signal,
      headers: isExternal ? undefined : {
        'Cache-Control': 'no-store',
      },
    });
    return true;
  } finally {
    window.clearTimeout(timer);
  }
}

async function hasRecoveredConnection(timeoutMs) {
  if (!window.navigator.onLine) return false;

  for (const url of CONNECTIVITY_URLS) {
    try {
      if (await fetchWithTimeout(url, timeoutMs)) return true;
    } catch (error) {
      reportWarning('[network-recovery] bağlantı kontrolü başarısız', error);
    }
  }

  return false;
}

async function updateServiceWorker() {
  if (!('serviceWorker' in navigator)) return;

  try {
    const registration = await navigator.serviceWorker.ready;
    await registration.update();
  } catch (error) {
    reportWarning('[network-recovery] service worker güncelleme kontrolü başarısız', error);
  }
}

export function useNetworkRecovery({
  autoReload = true,
  minOfflineMs = DEFAULT_MIN_OFFLINE_MS,
  onlineSettleMs = DEFAULT_ONLINE_SETTLE_MS,
  stabilityCheckMs = DEFAULT_STABILITY_CHECK_MS,
  probeTimeoutMs = DEFAULT_PROBE_TIMEOUT_MS,
} = {}) {
  const [isOnline, setIsOnline] = useState(() => window.navigator.onLine);
  const recoveringRef = useRef(false);
  const settleTimerRef = useRef(null);
  const sawOfflineRef = useRef(sessionStorage.getItem(OFFLINE_SEEN_KEY) === '1' || !window.navigator.onLine);

  useEffect(() => {
    const markOffline = () => {
      sawOfflineRef.current = true;
      sessionStorage.setItem(OFFLINE_SEEN_KEY, '1');
      if (!sessionStorage.getItem(OFFLINE_STARTED_KEY)) {
        sessionStorage.setItem(OFFLINE_STARTED_KEY, String(Date.now()));
      }
      if (settleTimerRef.current) {
        window.clearTimeout(settleTimerRef.current);
        settleTimerRef.current = null;
      }
      setIsOnline(false);
    };

    const recoverIfNeeded = async () => {
      setIsOnline(true);
      if (!autoReload || recoveringRef.current || !sawOfflineRef.current) return;

      recoveringRef.current = true;
      const offlineStartedAt = Number(sessionStorage.getItem(OFFLINE_STARTED_KEY) || Date.now());
      const offlineDuration = Date.now() - offlineStartedAt;

      if (offlineDuration < minOfflineMs) {
        sessionStorage.removeItem(OFFLINE_SEEN_KEY);
        sessionStorage.removeItem(OFFLINE_STARTED_KEY);
        sawOfflineRef.current = false;
        recoveringRef.current = false;
        return;
      }

      const firstCheck = await hasRecoveredConnection(probeTimeoutMs);
      if (!firstCheck) {
        recoveringRef.current = false;
        return;
      }

      await new Promise(resolve => window.setTimeout(resolve, stabilityCheckMs));
      const secondCheck = await hasRecoveredConnection(probeTimeoutMs);

      if (secondCheck) {
        await updateServiceWorker();

        const now = Date.now();
        const state = readRecoveryState(now);
        const cooldownMs = getCooldownMs(state.level, offlineDuration);
        const lastReload = readLastReloadAt();

        sessionStorage.removeItem(OFFLINE_SEEN_KEY);
        sessionStorage.removeItem(OFFLINE_STARTED_KEY);
        sawOfflineRef.current = false;
        writeRecoveryState({
          level: getNextLevel(state, offlineDuration),
          lastRecoveryAt: now,
        });

        if (now - lastReload > cooldownMs) {
          writeLastReloadAt(now);
          window.location.reload();
          return;
        }
      }

      recoveringRef.current = false;
    };

    const scheduleRecovery = () => {
      setIsOnline(true);
      if (settleTimerRef.current) window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = window.setTimeout(() => {
        settleTimerRef.current = null;
        recoverIfNeeded();
      }, onlineSettleMs);
    };

    window.addEventListener('offline', markOffline);
    window.addEventListener('online', scheduleRecovery);

    if (!window.navigator.onLine) {
      markOffline();
    }

    return () => {
      if (settleTimerRef.current) window.clearTimeout(settleTimerRef.current);
      window.removeEventListener('offline', markOffline);
      window.removeEventListener('online', scheduleRecovery);
    };
  }, [autoReload, minOfflineMs, onlineSettleMs, probeTimeoutMs, stabilityCheckMs]);

  return { isOnline };
}
