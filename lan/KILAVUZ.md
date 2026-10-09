# PikselPano — Okul Ağı Sürümü

Bu ayrı deneme sürümü, aynı okul ağındaki bilgisayarlardan pano düzenlemeye yarar.
Mevcut pikselpano.com web sürümündeki kayıtları kendiliğinden değiştirmez.

Adımları görsellerle izlemek için paketteki `KILAVUZ.pdf` dosyasını açın.
Ana sayfadaki Okul Ağı bölümünde PDF ayrıca indirilebilir.

## Kurulum

1. Paketi TV'ye bağlı pano bilgisayarında açın. Windows'ta `Kur.bat`, Linux'ta
   `Kur.sh` çalıştırın. Linux'ta gerekirse terminalde `sh Kur.sh` kullanın.
2. Açılan ekranda en az 12 karakterlik yönetim şifresi belirleyin.
3. Eski web panosunda Ayarlar → Yedekleme ile yedek alın; bu sürümün aynı
   bölümünden dosyayı aktarın. Yedeğin aslını saklayın.
4. Ayarlar → Okul Ağı içindeki yerel IP adresini aynı ağa bağlı başka
   bilgisayarda açın. Sertifikanın SHA-256 parmak izini pano bilgisayarındaki
   değerle karşılaştırın, ardından yönetim şifresiyle giriş yapın.

Paket Node.js'i içerir; ayrıca Node veya Python kurulmaz. Chromium tabanlı
Chrome, Edge, Chromium ya da Helium kurulu olmalıdır. Windows 10+ x64 veya
Linux x64 (glibc 2.28+, kernel 4.18+) gerekir; ARM ve 32 bit paket yoktur.

## Açılış ve tam ekran

Kurucu uygulamayı kullanıcıya ait kalıcı bir klasöre kopyalar ve kullanıcı
oturumu başlangıcına ekler; yönetici/root yetkisi istemez. Paket klasörünü
sonradan taşımanız kurulu uygulamayı etkilemez.

- Windows uygulama: `%LOCALAPPDATA%\PikselPano\App`
- Linux uygulama: `$XDG_DATA_HOME/PikselPano/App` (normalde `~/.local/share`)
- Windows başlangıç: kullanıcının Startup klasöründeki `PikselPano.vbs`
- Linux başlangıç: `~/.config/autostart/pikselpano.desktop`

Bilgisayar açılınca kullanıcı oturumu da açılmalıdır. Giriş ekranını otomatik
geçmek bu kurucunun işi değildir; okulun onayıyla işletim sisteminde otomatik
oturum açma ayarlanır. Masaüstü oturumu olmayan Linux sunucusu pano açmaz.

Başlangıçta doğrudan `/display` açılır; ayrı tarayıcı profili ve kiosk tam ekran
kullanılır. İçerik ve yerleşim geri gelir. Saat ve ders bilgileri güncel zamana
göre hesaplanır. Slayt/video oynatma son saniyesinden değil başlangıçtan devam
eder. Tam ekrandan çıkmak için Alt+F4 kullanabilirsiniz; pano kapatmak sunucudaki
kayıtları silmez. Kurulu klasördeki Başlat dosyasıyla yeniden açabilirsiniz.

Sunucu beklenmedik kapanırsa başlatıcı yeniden başlatır. Bilgisayarın tamamının
kilitlenmesi, disk arızası ve YouTube/GPU sürücü sorunları bu mekanizmayla
giderilemez. Daha önce donmaya neden olan video kullanımını yeniden artırmadan
önce okul cihazında ayrı deneme yapın.

## Ağ ve güvenlik

Pano bilgisayarı açık olmalıdır. TCP 9443 yalnızca okulun özel yerel ağına
erişim için açılır. 9444 yalnızca loopback'te ikinci başlatıcıyı engeller.
Modemden port yönlendirmesi yapmayın; uygulamayı internete açmayın.
Okulun BT personelinden yerel güvenlik duvarı ve ağ/VLAN izinlerini isteyin.
Kurucu güvenlik duvarını otomatik değiştirmez. Sabit DHCP adresi ayırmak önerilir.

Bağlantılar HTTPS kullanır. Yerel sertifika okulun kendi cihazında üretilir;
uzak tarayıcı ilk kez bağlanırken uyarı verebilir. Parmak izini doğrulamadan
uyarıyı geçmeyin. Yerel pano tarayıcısı yalnızca bu sertifikanın anahtarını
tanır; tüm sitelerin sertifika doğrulaması kapatılmaz.

İlk şifre sadece pano bilgisayarında belirlenir. Yönetim oturumu 12 saat sonra
biter; pano görüntüleme oturumu ayrı çalışır. Şifreyi yetkisiz kişilerle paylaşmayın.
Başka bir yönetici aynı veriyi değiştirirse eski açık form kaydetme sırasında
reddedilir; sayfayı yenileyip değişiklikleri kontrol edin.

## Verilerin korunması

İçerik, yüklenen medya ve yerleşim pano bilgisayarındaki SQLite veritabanında
tutulur; uzak tarayıcının kapanması bunları silmez. Kayıt onayı verilmiş işlemler
yeniden açıldığında yüklenir. Geri yükleme tüm bölümleri tek veritabanı işleminde
değiştirir. Yerel kayıt dosyaları bozulursa uygulama bunları boş verilerle sıfırlamaz.

- Windows veriler: `%LOCALAPPDATA%\PikselPano\OkulAgi`
- Linux veriler: `$XDG_DATA_HOME/PikselPano/OkulAgi`
- `pano.sqlite`, `pano.sqlite-wal`, `pano.sqlite-shm`: kayıtlar; çalışırken silmeyin.
- `tls.json`: sertifika ve özel anahtar; paylaşmayın.
- `baslangic.log`: başlatma hataları; içerik ve şifre yazdırılmaz.

Kurulum klasörüne dokunmak veri klasörünü silmez. Disk/cihaz arızasına karşı
Ayarlar → Yedekleme'den düzenli JSON yedeği alın ve başka diskte saklayın.
Aktif veritabanını dosya kopyasıyla taşımak yerine uygulama yedeğini kullanın.
İnternet yokken yerel içerik çalışır; hava, haber ve YouTube internet gerektirir.
Web sürümünün bulut analiz ve otomatik web güncelleme bileşenleri LAN'da çalışmaz.

## Sürekli kullanıma geçmeden önce

Pano hazırlayın, başka bilgisayardan duyuru ve yerleşim değiştirin. Pano
bilgisayarını yeniden başlatın: oturum açıldıktan sonra tam ekran ve kayıtları
kontrol edin. İnterneti kesin; yerel içeriklerin kaldığını kontrol edin. Okul
cihazınızda bir gün denemeden mevcut çalışan panonun yerine koymayın.

Destek: destek@pikselpano.com
