// Verilen aralıkta "sığıyor" koşulunu sağlayan en büyük tam sayı boyutu bulur.
// Koşul büyüdükçe bozulan (tek yönlü) bir ölçü olmalıdır: metin büyüdükçe taşar.
// Hiçbir boyut sığmazsa en küçük boyut döner; böylece metin asla kaybolmaz.
export function findLargestFit({ min, max, fits }) {
  let low = Math.floor(min);
  let high = Math.floor(max);
  let best = low;
  if (high < low) return low;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (fits(mid)) {
      best = mid;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  return best;
}
