import React from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  ExternalLink,
  Globe2,
  Info,
  Instagram,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CHANGELOG, LATEST_RELEASE } from '@/data/changelog';

const PRODUCT_LINKS = [
  {
    label: 'pikselpano.com',
    href: 'https://www.pikselpano.com/',
    icon: Globe2,
  },
  {
    label: 'pikselpano.destek@gmail.com',
    href: 'mailto:pikselpano.destek@gmail.com',
    icon: Mail,
  },
  {
    label: 'Instagram: can_akalin',
    href: 'https://instagram.com/can_akalin',
    icon: Instagram,
  },
];

export default function AboutSettings() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="flex items-center gap-2 text-2xl font-heading font-bold">
          <Info className="h-6 w-6 text-primary" /> Hakkında
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">PikselPano, iletişim bilgileri ve güncel sürüm notları</p>
      </div>

      <Card className="overflow-hidden border-blue-200 bg-gradient-to-br from-blue-50 via-white to-cyan-50">
        <CardContent className="grid gap-6 p-6 sm:grid-cols-[auto_1fr] sm:items-center">
          <div className="flex h-24 w-24 items-center justify-center rounded-3xl border border-blue-100 bg-white p-3 shadow-sm">
            <img src="/branding/03_PikselPano_Ikon.png" alt="PikselPano logosu" className="h-full w-full object-contain" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-2xl font-black text-slate-900">PikselPano</h3>
              <Badge variant="secondary">Güncel · {LATEST_RELEASE.dateLabel}</Badge>
            </div>
            <p className="mt-2 max-w-2xl leading-relaxed text-slate-600">
              Okullardaki TV, akıllı tahta ve bilgisayar ekranlarını düzenli, okunaklı ve kolay yönetilen dijital bilgi panolarına dönüştüren ücretsiz bir uygulama.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Badge variant="outline" className="bg-white">Üyelik gerektirmez</Badge>
              <Badge variant="outline" className="bg-white">Veriler cihazda kalır</Badge>
              <Badge variant="outline" className="bg-white">Tarayıcıdan çalışır</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Geliştirici</CardTitle>
            <CardDescription>PikselPano bağımsız olarak geliştirilmekte ve ücretsiz sunulmaktadır.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="font-bold text-foreground">Can Akalın</p>
              <p className="text-sm text-muted-foreground">İngilizce Öğretmeni · Eğitim Teknolojileri Geliştiricisi</p>
            </div>
            <div className="grid gap-2">
              {PRODUCT_LINKS.map(({ label, href, icon: Icon }) => (
                <Button key={href} asChild variant="outline" className="justify-start">
                  <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel={href.startsWith('http') ? 'noreferrer' : undefined}>
                    <Icon className="mr-2 h-4 w-4" />
                    <span className="min-w-0 truncate">{label}</span>
                    {href.startsWith('http') ? <ExternalLink className="ml-auto h-3.5 w-3.5" /> : null}
                  </a>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-emerald-600" /> Gizlilik Yaklaşımı</CardTitle>
            <CardDescription>Okul içeriğinin kontrolü kullandığınız cihazda kalır.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm leading-relaxed text-muted-foreground">
            <p>Pano ayarları ve içerikleri üyelik hesabına gönderilmez; kullandığınız tarayıcının yerel depolama alanında saklanır.</p>
            <p>Başka bir bilgisayara geçerken Ayarlar → Yedekleme bölümünden eksiksiz yedek alabilirsiniz.</p>
            <Button asChild variant="outline"><Link to="/gizlilik">Gizlilik politikasını incele</Link></Button>
          </CardContent>
        </Card>
      </div>

      <section aria-labelledby="changelog-title" className="space-y-4">
        <div>
          <h3 id="changelog-title" className="flex items-center gap-2 text-xl font-heading font-bold">
            <Sparkles className="h-5 w-5 text-amber-500" /> Neler Değişti?
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">PikselPano’da yaptığım önemli geliştirmeleri ve düzeltmeleri burada paylaşıyorum.</p>
        </div>

        <div className="space-y-4">
          {CHANGELOG.map((release, index) => (
            <Card key={release.id} className={index === 0 ? 'border-blue-200' : undefined}>
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="text-lg">{release.title}</CardTitle>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                    <CalendarDays className="h-3.5 w-3.5" /> {release.dateLabel}
                  </span>
                </div>
                <CardDescription>{release.summary}</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {release.items.map(item => (
                    <li key={item} className="flex items-start gap-2 text-sm leading-relaxed text-slate-600">
                      <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-blue-500" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
