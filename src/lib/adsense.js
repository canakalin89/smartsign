// Google AdSense yapılandırması.
// ADSENSE_CLIENT boş bırakıldığında hiçbir reklam script'i yüklenmez ve
// reklam alanları render edilmez — site reklamsız çalışmaya devam eder.
// Reklamlar yalnızca landing sayfasında kullanılır; /display ve /settings
// rotalarına bu modül hiçbir zaman import edilmemelidir.

export const ADSENSE_CLIENT = 'ca-pub-3174126597743659';

export const ADSENSE_SLOTS = {
  landingMid: '', // landing sayfası orta bölüm reklam birimi slot ID'si
  landingFooter: '', // landing sayfası footer üstü reklam birimi slot ID'si
};

let scriptInjected = false;

export function loadAdSense() {
  if (!ADSENSE_CLIENT || scriptInjected || typeof document === 'undefined') return;
  scriptInjected = true;
  const script = document.createElement('script');
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;
  script.async = true;
  script.crossOrigin = 'anonymous';
  document.head.appendChild(script);
}
