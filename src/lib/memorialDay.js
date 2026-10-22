// Tarih, panonun çalıştığı bilgisayarın yerel saatine göre değerlendirilir.
export function isMemorialDay(date = new Date()) {
  return date.getMonth() === 10 && date.getDate() === 10;
}

export function subscribeMemorialDay(onChange) {
  let timer;
  const schedule = () => {
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    // Gece yarısını kaçırma; saat/tarih elle değiştirilirse en geç bir dakikada yakala.
    timer = setTimeout(check, Math.min(60000, midnight.getTime() - now.getTime()));
  };
  const check = () => {
    clearTimeout(timer);
    onChange();
    schedule();
  };
  schedule();
  globalThis.window?.addEventListener('focus', check);
  globalThis.document?.addEventListener('visibilitychange', check);
  return () => {
    clearTimeout(timer);
    globalThis.window?.removeEventListener('focus', check);
    globalThis.document?.removeEventListener('visibilitychange', check);
  };
}
