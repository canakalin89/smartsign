import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { lanRequest } from '@/lib/lanClient';

export default function NetworkSettings() {
  const [status, setStatus] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { lanRequest('status').then(setStatus).catch(e => setError(e.message)); }, []);
  const logout = async () => {
    try { await lanRequest('logout', {}); window.location.assign('/display'); }
    catch (e) { setError(e.message); }
  };
  return <div className="space-y-6">
    <div><h2 className="text-2xl font-bold">Okul Ağı</h2><p className="mt-1 text-sm text-muted-foreground">İçerikler ve pano düzeni bu okulun pano bilgisayarında saklanır.</p></div>
    <Card><CardHeader><CardTitle>Başka bilgisayardan düzenleme</CardTitle></CardHeader><CardContent className="space-y-4">
      <p>Okulun aynı ağına bağlı bir bilgisayarda aşağıdaki adreslerden yerel ağ adresini açın. 127.0.0.1 yalnızca pano bilgisayarında çalışır.</p>
      <ul className="space-y-2">{status?.addresses.map(address => <li key={address}><a href={address} className="break-all font-mono text-sm underline">{address}</a></li>)}</ul>
      <p className="text-sm text-muted-foreground">İlk bağlantıda tarayıcı, yerel sertifika için uyarı gösterebilir. Devam etmeden önce sertifikanın SHA-256 parmak izini pano bilgisayarındaki bu değerle karşılaştırın:</p>
      <p className="break-all rounded-md bg-muted p-3 font-mono text-xs">{status?.fingerprint}</p>
      <p className="text-sm text-muted-foreground">Pano bilgisayarına sabit yerel IP ayırın. 9443 bağlantı noktasını internete açmayın. Yönetim şifresini yalnızca yetkili personelle paylaşın.</p>
    </CardContent></Card>
    <Card><CardHeader><CardTitle>Açılış ve kayıtlar</CardTitle></CardHeader><CardContent className="space-y-3"><p>Kurulumdan sonra kullanıcı oturumu açıldığında pano tam ekran başlar. İçerikler, medya ve yerleşim korunur. Saat ve günlük bilgiler açılıştaki güncel zamana göre devam eder.</p><p className="text-sm text-muted-foreground">Yedekleme bölümünden düzenli yedek alın. Tarayıcı profilini silmek sunucudaki içerikleri silmez; bilgisayarın disk arızası için ayrıca yedek gerekir.</p><Button variant="outline" onClick={logout}>Yönetim Oturumunu Kapat</Button></CardContent></Card>
    {error && <p role="alert" className="text-red-700">{error}</p>}
  </div>;
}
