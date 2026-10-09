import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { connectLanEvents, lanRequest, loadLanSession, subscribeLan } from '@/lib/lanClient';

const QUERY_KEYS = { SchoolSettings: 'settings', Announcement: 'announcements', DutyStaff: 'dutyStaff', Slide: 'slides', SchoolBirthday: 'birthdays', CustomModule: 'customModules', YouTube: 'youtube' };

export default function LanSession({ children }) {
  const location = useLocation();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState(null);
  const [error, setError] = useState('');
  const [connection, setConnection] = useState('');
  const [remoteEdit, setRemoteEdit] = useState(false);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const refresh = async () => {
    try { setStatus(await loadLanSession()); setError(''); }
    catch (e) { setError(e.message); }
  };
  useEffect(() => {
    let cancelled = false;
    const check = () => loadLanSession().then(value => { if (!cancelled) { setStatus(value); setError(''); } }).catch(e => { if (!cancelled) setError(e.message); });
    check();
    const retry = window.setInterval(() => { if (!status?.role) check(); }, 5000);
    return () => { cancelled = true; window.clearInterval(retry); };
  }, [status?.role]);
  useEffect(() => {
    if (!status?.role) return;
    const unsubscribe = subscribeLan(changed => {
      for (const name of changed) if (QUERY_KEYS[name]) queryClient.invalidateQueries({ queryKey: [QUERY_KEYS[name]] });
    });
    const disconnect = connectLanEvents(setConnection, () => setRemoteEdit(true), status.local && location.pathname === '/display', setStatus);
    return () => { unsubscribe(); disconnect(); };
  }, [status?.role, status?.local, location.pathname, queryClient]);
  const submit = async event => {
    event.preventDefault(); setError('');
    if (!status.configured && password !== confirm) { setError('Şifreler eşleşmiyor.'); return; }
    setBusy(true);
    try { await lanRequest(status.configured ? 'login' : 'setup', { password }); await refresh(); setPassword(''); setConfirm(''); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };
  const needsLogin = !status?.role || (location.pathname.startsWith('/settings') && status.role !== 'admin');
  if (!status || needsLogin) return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-5">
      <Card className="w-full max-w-md">
        <CardHeader><img src="/branding/03_PikselPano_Ikon.png" className="mb-3 h-12 w-12 object-contain" alt="PikselPano" /><CardTitle>Okul Ağı Sürümü</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {!status ? <p role="status">Pano bilgisayarına bağlanılıyor…</p> : !status.configured && !status.local ? <p>İlk kurulumu pano bilgisayarında tamamlayın. Ardından buradan yönetim şifresiyle giriş yapabilirsiniz.</p> : (
            <form className="space-y-4" onSubmit={submit}>
              <p className="text-sm text-muted-foreground">{status.configured ? 'Panoyu düzenlemek için yönetim şifresini girin.' : 'Bir yönetim şifresi belirleyin. Okul ağındaki diğer bilgisayarlardan bu şifreyle giriş yapılacak.'}</p>
              <div className="space-y-2"><Label htmlFor="lan-password">Yönetim şifresi</Label><Input id="lan-password" type="password" required minLength={status.configured ? undefined : 12} maxLength={128} value={password} onChange={e => setPassword(e.target.value)} autoComplete={status.configured ? 'current-password' : 'new-password'} /></div>
              {!status.configured && <div className="space-y-2"><Label htmlFor="lan-confirm">Şifreyi tekrar girin (en az 12 karakter)</Label><Input id="lan-confirm" type="password" required minLength={12} maxLength={128} value={confirm} onChange={e => setConfirm(e.target.value)} autoComplete="new-password" /></div>}
              <Button disabled={busy} type="submit" className="w-full">{busy ? 'Bağlanılıyor…' : status.configured ? 'Yönetime Giriş Yap' : 'Kurulumu Tamamla'}</Button>
              {status.role === 'viewer' && <a href="/display" className="block text-center text-sm underline">Panoya dön</a>}
            </form>
          )}
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        </CardContent>
      </Card>
    </main>
  );
  if (location.pathname === '/') return <Navigate to="/display" replace />;
  return <>{children}{(connection || remoteEdit) && <div role="status" className="fixed bottom-3 left-1/2 z-[300] max-w-[90vw] -translate-x-1/2 rounded-lg bg-amber-100 px-4 py-3 text-sm text-amber-950 shadow-md">{connection || 'Başka bir yönetici panoyu değiştirdi. Açık formu kaydetmeden önce sayfayı yenileyin.'}{remoteEdit && !connection && <Button size="sm" variant="outline" className="ml-3" onClick={() => window.location.reload()}>Yenile</Button>}</div>}</>;
}
