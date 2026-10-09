import fs from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const root = path.resolve(process.env.LOCALAPPDATA, 'PikselPano', 'App');
const nodePath = path.join(root, 'node.exe');
const launcherPath = path.join(root, 'launcher.mjs');
try {
  if ((await fs.readFile(launcherPath, 'utf8')).includes('--stop')) {
    const launcher = await import(pathToFileURL(launcherPath));
    await launcher.stopLauncher();
  }
} catch (error) { if (error.code !== 'ENOENT') throw error; }
// Eski kurulum: yalnızca doğrulanmış uygulama yollarındaki süreç ağacı kapatılır.
const query = spawnSync('powershell.exe', ['-NoProfile', '-Command', "Get-CimInstance Win32_Process -Filter \"Name = 'node.exe'\" | Select-Object ProcessId,ExecutablePath,CommandLine | ConvertTo-Json -Compress"], { encoding: 'utf8', windowsHide: true });
if (query.status !== 0) throw new Error('Çalışan pano süreçleri doğrulanamadı.');
const processes = JSON.parse(query.stdout.trim() || '[]');
for (const child of Array.isArray(processes) ? processes : [processes]) {
  if (child.ExecutablePath?.toLowerCase() !== nodePath.toLowerCase()) continue;
  if (![launcherPath, path.join(root, 'server.mjs')].some(file => child.CommandLine?.includes(`"${file}"`) || child.CommandLine?.endsWith(` ${file}`))) continue;
  const result = spawnSync('taskkill.exe', ['/PID', String(child.ProcessId), '/T', '/F'], { windowsHide: true, encoding: 'utf8' });
  if (result.status !== 0) {
    const check = spawnSync('powershell.exe', ['-NoProfile', '-Command', `Get-Process -Id ${child.ProcessId} -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Id`], { windowsHide: true, encoding: 'utf8' });
    if (check.stdout.trim()) throw new Error('Çalışan pano kapatılamadı; yeniden başlatıp tekrar deneyin.');
  }
}
