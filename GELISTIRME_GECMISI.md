# PikselPano — Geliştirme Geçmişi

Proje: Okullar için yerel depolama tabanlı dijital pano PWA  
GitHub: https://github.com/canakalin89/smartsign  
Canlı site: https://smartsign-rouge.vercel.app  

---

## Proje Özeti

PikselPano, okul koridorlarında LCD/akıllı tahta ekranlarında çalışmak üzere tasarlanmış
tam ekran dijital pano uygulamasıdır. Backend yoktur; tüm veriler tarayıcıda
IndexedDB + localStorage üzerinde saklanır. React + Vite ile geliştirilmiş, Vercel'de
yayında, PWA olarak kurulabilir.

---

## Temel Özellikler

- Drag & drop grid düzeni (24 sütun, react-grid-layout)
- 5 hazır şablon + özelleştirilebilir düzen
- 11 widget: Takvim, Atatürk, Nöbet, Duyuru, Doğum Günü, Slayt, Geri Sayım, Ders Saati, Haberler, YouTube, Özel Modül
- Hava durumu (OpenMeteo API, Türkiye şehir/ilçe seçimi, animasyonlu temalar)
- Kayan yazı (renk, hız, boyut özelleştirme)
- TRT Eğitim RSS haber akışı
- Excel'den toplu veri yükleme (nöbet, doğum günleri)
- JSON yedek/geri yükleme
- PWA (offline çalışma, ana ekrana eklenebilir)
- Vercel deploy + Netlify Functions (RSS proxy)

---

## Geliştirme Aşamaları

### Başlangıç — Base44'ten Bağımsızlaşma
- `ecec20d` Base44 bağımlılığı kaldırıldı, tüm veriler localStorage'a taşındı
- `22ae534` Veri depolama localStorage'dan IndexedDB'ye geçiş (idb-keyval)
- `ce441e9` IndexedDB'den localStorage'a geri geçiş (kararlılık için)
- `6295533` PWA desteği eklendi + klasör seçimi + video desteği + hibrit IndexedDB/localStorage

### Widget Geliştirmeleri
- `d02464d` YouTube bileşeni, marquee özelleştirme
- `5b7d1c1` Özel modül sistemi (HTML editör, YouTube/iframe desteği)
- `cbf0f19` Birden fazla özel modül desteği, renk/padding ayarları
- `66d653b` Eksiksiz YouTube widget + slayt alanında YouTube desteği
- `6ae2b98` YouTube siyah ekran sorunu çözüldü, her video ayrı widget
- `ad9bebf` TRT Eğitim haber widget'ı eklendi
- `e4b1ba1` Haber widget'ına RSS görseli ve kısa açıklama eklendi
- `12d4c41` Atatürk widget kapsamlı yenileme (milli bayram modu, alıntı döngüsü)
- `780acce` Milli günlerde Atatürk widget'ı bayrak moduna geçiyor
- `aeec918` Doğum günü widget yenileme

### Grid ve Düzen
- `4d083b9` Grid kolon sayısı 12'den 24'e çıkarıldı (daha ince kontrol)
- `dd084a4` Grid hücreleri kare yapıldı
- `9e8f208` Widget boyut kısıtları kaldırıldı, 1×1'e kadar küçültülebilir
- `0486670` Düzenleme modunda widget grid boyutu gösterimi
- `700986e` Grid düzen modları widget'lara aktarılıyor (wide/tall/compact)
- `3b34e2a` Metin ve zamanlayıcı widget'ları grid moduna göre uyarlandı
- `c5aae11` Layout şablonları yeniden tasarlandı
- `6b115ac` Düzenleme modunda grid boyutu kararlı hale getirildi
- `9dd3be6` Grid footer ile hizalandı, boyutlandırma kararlılaştırıldı

### Ders Saati Widget
- `66ea5a2` Yatay ders saati düzeni eklendi
- `db704e8` Geniş düzenler için yatay mod kullanılıyor
- `5828452` Widget ölçülen boyutuna göre uyarlanıyor
- `730a295` Tall düzende okunabilirlik korunuyor

### Duyurular Widget
- `0f88f70` Duyurular widget tamamen yeniden tasarlandı
- `fefa265` Otomatik font ölçeklendirme + scroll yedek
- `a8ed182` Duyuru öncelik sistemi kaldırıldı (acil/önemli/normal), sadeleştirildi

### Başlık (Header)
- `f21c1d8` Hava durumuna göre header tema değişimi toggle ile ayarlanabilir
- `36e867c` Hava durumu header'ı yatay düzene geçirildi
- `e066971` Pano grid görünür alana kısıtlandı

### Landing Page
- `12ff0ea` Landing sayfası eklendi
- `2fe2441` Landing sayfası kapsamlı yeniden tasarım
- `4616f95` PWA kurulum talimatları eklendi
- `bd8c45a` Gerçek uygulama ekranları showcase'e eklendi
- `6f36eba` İllüstrasyonlu showcase
- `844b6c4` Mesajlaşma ve metin iyileştirmeleri

### PWA ve Yayın
- `b1c4dd6` PWA scope `/display` ile sınırlandırıldı
- `54bf47b` PWA manifest kurulabilirliği iyileştirildi
- `35aa5fb` Favicon ve ikonlar PNG olarak eklendi
- `f6f2622` PikselPano favicon ve ikon seti oluşturuldu
- `c404373` Favicon yeniden tasarlandı
- `0173948` Favicon sadeleştirildi

### İsimlendirme
- `60783e1` Uygulama adı SmartSign → PikselPano

### Temizlik ve Performans
- `9d11030` Toplu silme O(N²) → O(N) performans iyileştirmesi (1051 kayıt anlık)
- `3a55c84` Kod hijyeni ve ürün dili temizliği
- `02275e5` Güvenlik ve temizlik review paketi
- `707a13b` Error boundary + settings sayfaları lazy loading
- `d70a1f9` Pano arka plan iş yükü azaltıldı
- `fb42d9a` Proje temizliği, 37 kullanılmayan UI bileşeni kaldırıldı, README güncellendi

---

## Bu Konuşmada Yapılanlar

### Analiz
- Projenin tüm dosyaları (widget'lar, settings sayfaları, lib/hooks) incelendi
- GitHub repo ve canlı site kontrol edildi
- Gerçek bug'lar tespit edildi, yanlış alarm iddialar ayıklandı

### Değişiklikler (commit sırasıyla)

| Commit | Değişiklik |
|--------|-----------|
| `a8ed182` | Duyuru öncelik sistemi kaldırıldı (widget + ayarlar + CSS + demo veri); grid `compactType=null` / `preventCollision=false` eklendi |
| `ee31cf7` | **Backup düzeltmesi:** Import artık append yerine replace yapıyor. SchoolSettings (logo, hava durumu, ders saatleri) artık doğru geri yükleniyor. Diğer entityler import öncesi temizlenip yeniden yükleniyor (kopya kayıt sorunu çözüldü) |
| `b5794fb` | `F11` tuş kısayolu eklendi — pano ekranında tam ekran toggle |

### Kiosk Modu Notu
Chromium `--kiosk` parametresiyle başlatıldığında OS seviyesinde fullscreen yapıyor;
F11 de dahil browser kısayolları çalışmıyor. Çözüm: `--kiosk` yerine
`--start-fullscreen` kullanmak. Başlatma komutu:

```
chromium-browser --start-fullscreen https://smartsign-rouge.vercel.app/display
```

Linux Mint autostart için (`~/.config/autostart/pikselpano.desktop`):
```ini
[Desktop Entry]
Type=Application
Name=PikselPano
Exec=chromium-browser --start-fullscreen https://smartsign-rouge.vercel.app/display
X-GNOME-Autostart-enabled=true
```

Autologin: Sistem Ayarları → Kullanıcılar ve Gruplar → Otomatik Oturum Aç

---

## Teknik Notlar

- **Veri katmanı:** `src/lib/localStore.js` — IndexedDB (birincil) + localStorage (hızlı cache) + memory cache
- **Entity'ler:** SchoolSettings, Announcement, DutyStaff, Slide, SchoolBirthday, CustomModule, YouTube
- **Grid:** 24 sütun × 20 satır, 6px margin, react-grid-layout
- **Ölçeklendirme:** `useContainerScale` (widget bazlı), `useScale` (global)
- **RSS Proxy:** `netlify/functions/trt-egitim-news.mjs` — Vercel'de `/api/` path'i üzerinden erişiliyor
- **Yedek format:** JSON (`version: 1`), entity verileri + localStorage düzen anahtarları

---

*Son güncelleme: 2026-06-10*
