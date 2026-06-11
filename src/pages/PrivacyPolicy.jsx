import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Monitor } from 'lucide-react';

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
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-[#0d1626]">
            <Monitor className="h-5 w-5" />
          </span>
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
        <p className="mt-2 text-sm text-slate-400">Son güncelleme: 11 Haziran 2026</p>

        <div className="mt-8 space-y-8 leading-relaxed text-slate-300">
          <section>
            <h2 className="text-xl font-bold text-white">Verileriniz cihazınızda saklanır</h2>
            <p className="mt-3">
              PikselPano&rsquo;nun sunucusu ve üyelik sistemi yoktur. Pano içerikleri
              (duyurular, slaytlar, nöbet listeleri, doğum günleri, okul bilgileri ve
              ayarlar) yalnızca kullandığınız cihazın tarayıcısında saklanır; bize veya
              üçüncü bir tarafa gönderilmez. Verilerinizi Ayarlar &rarr; Yedekleme
              sayfasından dosya olarak dışa aktarabilir ve dilediğinizde silebilirsiniz.
            </p>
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
            <h2 className="text-xl font-bold text-white">Reklamlar ve çerezler</h2>
            <p className="mt-3">
              Yalnızca tanıtım (ana) sayfamızda Google AdSense reklamları gösterilir.
              Google ve iş ortakları, reklam sunmak ve ilgi alanına dayalı reklamları
              kişiselleştirmek için çerez kullanabilir. Google&rsquo;ın reklamlarda
              çerezleri nasıl kullandığını{' '}
              <a
                className="font-medium text-sky-300 hover:text-sky-200"
                href="https://policies.google.com/technologies/ads?hl=tr"
                target="_blank"
                rel="noreferrer"
              >
                Google Reklam Teknolojileri
              </a>{' '}
              sayfasından inceleyebilir, kişiselleştirilmiş reklamları{' '}
              <a
                className="font-medium text-sky-300 hover:text-sky-200"
                href="https://adssettings.google.com"
                target="_blank"
                rel="noreferrer"
              >
                Reklam Ayarları
              </a>{' '}
              üzerinden kapatabilirsiniz. Pano ekranında (/display) ve yönetim panelinde
              reklam gösterilmez.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white">İletişim</h2>
            <p className="mt-3">
              Gizlilikle ilgili sorularınız için{' '}
              <a
                className="font-medium text-sky-300 hover:text-sky-200"
                href="mailto:canakalin59@gmail.com"
              >
                canakalin59@gmail.com
              </a>{' '}
              adresine yazabilirsiniz.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
