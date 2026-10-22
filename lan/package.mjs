import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { build } from 'esbuild';

const root = path.resolve('.');
const { version } = JSON.parse(await fs.readFile(path.join(root, 'lan', 'package.json'), 'utf8'));
const output = path.join(root, 'output', 'lan-build');
const release = 'v24.22.1';
const base = `https://nodejs.org/download/release/${release}`;
await fs.mkdir(output, { recursive: true });
const sumsResponse = await fetch(`${base}/SHASUMS256.txt`);
if (!sumsResponse.ok) throw new Error('Resmi Node sağlama listesi okunamadı');
const sums = await sumsResponse.text();
async function download(file) {
  const expected = sums.split('\n').find(line => line.endsWith(`  ${file}`))?.split(' ')[0];
  if (!expected) throw new Error(`Resmi SHA-256 bulunamadı: ${file}`);
  const destination = path.join(output, path.basename(file));
  let bytes;
  try { bytes = await fs.readFile(destination); } catch { /* İlk indirme. */ }
  if (!bytes || createHash('sha256').update(bytes).digest('hex') !== expected) {
    const response = await fetch(`${base}/${file}`);
    if (!response.ok) throw new Error(`İndirilemedi: ${file}`);
    bytes = Buffer.from(await response.arrayBuffer());
    if (createHash('sha256').update(bytes).digest('hex') !== expected) throw new Error(`SHA-256 uyuşmazlığı: ${file}`);
    await fs.writeFile(destination, bytes);
  }
  return destination;
}
const [windowsNode, linuxArchive] = await Promise.all([download('win-x64/node.exe'), download(`node-${release}-linux-x64.tar.gz`)]);
const common = path.join(output, 'common');
await fs.mkdir(common, { recursive: true });
const bundle = await build({ entryPoints: ['lan/main.mjs'], bundle: true, platform: 'node', target: 'node24', format: 'esm', outfile: path.join(common, 'server.mjs'), metafile: true, banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" } });
const webTarget = path.resolve(common, 'web');
if (!webTarget.startsWith(`${path.resolve(output)}${path.sep}`)) throw new Error('Paketleme hedefi geçersiz');
await fs.rm(webTarget, { recursive: true, force: true });
await fs.cp(path.join(root, 'output', 'lan-web'), webTarget, { recursive: true });
await fs.cp(path.join(root, 'public'), webTarget, { recursive: true, filter: source => path.basename(source) !== 'downloads' });
await fs.copyFile(path.join(root, 'lan', 'launcher.mjs'), path.join(common, 'launcher.mjs'));
await fs.copyFile(path.join(root, 'lan', 'KILAVUZ.md'), path.join(common, 'KILAVUZ.md'));
await fs.copyFile(path.join(root, 'public', 'downloads', 'pikselpano-okul-agi-kilavuz.pdf'), path.join(common, 'KILAVUZ.pdf'));
let licenses = 'PikselPano bağımlılık lisansları\n';
const packageRoots = new Set(Object.keys(bundle.metafile.inputs).filter(file => file.includes('node_modules/')).map(file => {
  const parts = file.split('/'); const at = parts.lastIndexOf('node_modules');
  return parts.slice(0, at + (parts[at + 1].startsWith('@') ? 3 : 2)).join('/');
}));
const runtimePackages = spawnSync(process.execPath, [process.env.npm_execpath || path.join(path.dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js'), 'ls', '--parseable', '--all', '--omit=dev'], { encoding: 'utf8' });
if (runtimePackages.status !== 0) throw new Error('Bağımlılık lisans listesi okunamadı');
for (const directory of runtimePackages.stdout.split(/\r?\n/).filter(directory => directory.includes('node_modules'))) packageRoots.add(directory);
const checkedPackages = new Set();
for (const packageRoot of packageRoots) {
  const absolute = path.resolve(packageRoot);
  if (checkedPackages.has(absolute)) continue;
  checkedPackages.add(absolute);
  const candidates = (await fs.readdir(packageRoot)).filter(file => /^(licen[cs]e|notice)/i.test(file));
  for (const file of candidates) licenses += `\n\n--- ${packageRoot} / ${file} ---\n${await fs.readFile(path.join(packageRoot, file), 'utf8')}`;
}
await fs.writeFile(path.join(common, 'THIRD-PARTY-LICENSES.txt'), licenses);
const downloads = path.join(root, 'public', 'downloads');
await fs.mkdir(downloads, { recursive: true });
// Python yalnızca geliştirici paketleme adımında kullanılır; kurulum paketine gerekmez.
const result = spawnSync(process.env.PIKSELPANO_BUILD_PYTHON || 'python', [path.join(root, 'lan', 'package_installers.py'), common, windowsNode, linuxArchive, downloads, path.join(root, 'lan'), version, ...process.argv.slice(2)], { stdio: 'inherit' });
if (result.status !== 0) throw new Error('Paketler oluşturulamadı');
const archives = spawnSync(process.env.PIKSELPANO_BUILD_PYTHON || 'python', [path.join(root, 'lan', 'package_archives.py'), common, windowsNode, linuxArchive, downloads, path.join(root, 'lan')], { stdio: 'inherit' });
if (archives.status !== 0) throw new Error('Taşınabilir paketler oluşturulamadı');
console.log(`Paketler hazır: ${downloads}`);
