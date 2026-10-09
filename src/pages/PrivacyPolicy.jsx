import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function PrivacyPolicy() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0d1626] text-white">
      <nav className="mx-auto flex max-w-3xl items-center justify-between px-5 py-5">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-3"
          aria-label="PikselPano ana sayfa"
        >
          <img
            src="/branding/03_PikselPano_Ikon.png"
            alt=""
            aria-hidden="true"
            className="h-10 w-10 rounded-lg bg-white object-contain p-1"
          />
          <span className="text-xl font-black">PikselPano</span>
        </button>
        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-white/10"
        >
          <ArrowLeft className="h-4 w-4" />
          Ana Sayfa
        </button>
      </nav>

      <main className="mx-auto max-w-3xl px-5 pb-16 pt-6">
        <h1 className="text-3xl font-black">Gizlilik Politikası</h1>
        <p className="mt-2 text-sm text-slate-400">Son güncelleme: 9 Ekim 2026</p>

        <div className="mt-8 space-y-8 leading-relaxed text-slate-300">
          <section>
            <h2 className="text-xl font-bold text-white">Verileriniz cihazınızda saklanır</h2>
            <p className="mt-3">
              PikselPano web sürümü üyelik gerektirmez. Bu sürümde pano içerikleri
              (duyurular, slaytlar, nöbet listeleri, doğum günleri, okul bilgileri ve
              ayarlar) yalnızca kullandığınız cihazın tarayıcısında saklanır; bize veya
              üçüncü bir tarafa gönderilmez. Verilerinizi Ayarlar &rarr; Yedekleme
              sayfasından dosya olarak dışa aktarabilir ve dilediğinizde silebilirsiniz.
            </p>
            <p className="mt-3">Ayrı okul ağı sürümünde içerikler pano bilgisayarındaki yerel veritabanında tutulur. Aynı okul ağındaki yetkili personel yönetim şifresiyle bu verilere erişebilir. Veriler uygulamanın bulut sunucusuna aktarılmaz. Yönetim şifresi güvenli bir özet olarak, oturum bilgileri de pano bilgisayarında saklanır.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white">Dış servisler</h2>
            <p className="mt-3">
              Pano ekranı; hava durumu için Open-Meteo, eğitim haberleri için TRT Haber
              RSS kaynağı ve eklediğiniz videolar için YouTube oynatıcısını kullanır. Bu
              servislere yalnızca ilgili içeriğin gösterilmesi için istek gönderilir.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white">Reklam ve ziyaret istatistikleri</h2>
            <p className="mt-3">
              Sitede hiçbir sayfada reklam gösterilmez. Site, yayınlandığı Vercel
              altyapısının sunduğu ziyaret ve performans istatistiklerini kullanır;
              bu istatistikler kişisel veri veya pano içeriğinizi içermez, ziyaretçiyi
              tanımlayan çerez kullanmaz.
            </p>
            <p className="mt-3">Okul ağı sürümünde bu Vercel analiz bileşenleri çalıştırılmaz. Yerel sunucu yalnızca giriş ve pano görüntüleme için gerekli oturum çerezini kullanır.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white">İletişim</h2>
            <p className="mt-3">
              Gizlilikle ilgili sorularınız için{' '}
              <a
                className="font-medium text-sky-300 hover:text-sky-200"
                href="mailto:destek@pikselpano.com"
              >
                destek@pikselpano.com
              </a>{' '}
              adresine yazabilirsiniz.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
