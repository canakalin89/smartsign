"""Hazır pano derlemesini işletim sisteminin kurulum/kaldırma paketlerine alır."""
import json
import os
import pathlib
import shutil
import subprocess
import sys
import tarfile

from PIL import Image

common, windows_node, linux_archive, downloads, source = map(pathlib.Path, sys.argv[1:6])
version = sys.argv[6]
windows_only = '--windows-only' in sys.argv[7:]
stage = common.parent / 'installers'
stage.mkdir(exist_ok=True)


def reset(name):
    target = stage / name
    assert target.resolve().parent == stage.resolve(), 'Geçersiz paketleme hedefi'
    if target.exists():
        shutil.rmtree(target)
    target.mkdir()
    return target


with tarfile.open(linux_archive, 'r:gz') as runtime:
    linux_node = runtime.extractfile(next(m for m in runtime.getmembers() if m.name.endswith('/bin/node'))).read()
    node_license = runtime.extractfile(next(m for m in runtime.getmembers() if m.name.endswith('/LICENSE'))).read()

windows = reset('windows')
shutil.copytree(common, windows, dirs_exist_ok=True)
shutil.copyfile(windows_node, windows / 'node.exe')
(windows / 'NODE-LICENSE.txt').write_bytes(node_license)
shutil.copyfile(source / 'installer' / 'stop-windows.mjs', windows / 'stop-windows.mjs')
icon = source.parent / 'public' / 'branding' / 'pikselpano-icon-512.png'
Image.open(icon).save(windows / 'pikselpano.ico', sizes=[(16, 16), (32, 32), (48, 48), (256, 256)])
(windows / 'PikselPano.vbs').write_bytes(b'\xff\xfe' + (
    'Set shell = CreateObject("WScript.Shell")\r\n'
    'root = shell.ExpandEnvironmentStrings("%LOCALAPPDATA%") & "\\PikselPano\\App"\r\n'
    'shell.Run Chr(34) & root & "\\node.exe" & Chr(34) & " " & Chr(34) & root & "\\launcher.mjs" & Chr(34), 0, False\r\n'
).encode('utf-16le'))
compiler = os.environ.get('PIKSELPANO_MAKENSIS', 'makensis')
prefix = '/' if os.name == 'nt' else '-'
subprocess.run([compiler, prefix + 'INPUTCHARSET', 'UTF8', prefix + 'DVERSION=' + version,
                prefix + 'DFILESEP=' + ('\\' if os.name == 'nt' else '/'),
                prefix + 'DPAYLOAD=' + str(windows.resolve()), prefix + 'DOUTPUT=' + str(downloads.resolve()),
                prefix + 'DSOURCE=' + str((source / 'installer').resolve()),
                str(source / 'installer' / 'windows.nsi')], check=True)
assert (downloads / 'pikselpano-okul-agi-windows-x64.exe').read_bytes().startswith(b'MZ')
assert (windows / 'KILAVUZ.pdf').read_bytes() == (common / 'KILAVUZ.pdf').read_bytes()
assert not list(windows.glob('*.bat')) and not list(windows.glob('*.sh'))

if not windows_only:
    linux = reset('linux')
    app = linux / 'opt' / 'pikselpano-okul-agi'
    shutil.copytree(common, app)
    (app / 'node').write_bytes(linux_node)
    (app / 'node').chmod(0o755)
    (app / 'NODE-LICENSE.txt').write_bytes(node_license)
    desktop = linux / 'usr' / 'share' / 'applications' / 'pikselpano-okul-agi.desktop'
    desktop.parent.mkdir(parents=True)
    shutil.copyfile(source / 'installer' / 'linux.desktop', desktop)
    png = linux / 'usr' / 'share' / 'icons' / 'hicolor' / '512x512' / 'apps' / 'pikselpano-okul-agi.png'
    png.parent.mkdir(parents=True)
    shutil.copyfile(icon, png)
    control = linux / 'DEBIAN'
    control.mkdir()
    (control / 'control').write_text(
        f'Package: pikselpano-okul-agi\nVersion: {version}\nArchitecture: amd64\n'
        'Maintainer: Can Akalın <destek@pikselpano.com>\nSection: education\nPriority: optional\n'
        f'Installed-Size: {sum(f.stat().st_size for f in linux.rglob("*") if f.is_file()) // 1024}\n'
        'Depends: libc6 (>= 2.28), libstdc++6 (>= 8), procps, coreutils, grep\n'
        'Homepage: https://www.pikselpano.com/okul-agi\n'
        'Description: Okul ağından yönetilen dijital pano\n'
        ' Tam ekran pano, kalıcı içerik ve aynı okul ağından şifreli yönetim.\n', encoding='utf-8')
    removal = (source / 'installer' / 'linux-remove.sh').read_text(encoding='utf-8').replace('\r\n', '\n')
    (control / 'prerm').write_text(removal, encoding='utf-8')
    (control / 'prerm').chmod(0o755)
    deb = downloads / 'pikselpano-okul-agi-linux-amd64.deb'
    subprocess.run(['dpkg-deb', '--build', '--root-owner-group', str(linux), str(deb)], check=True)
    subprocess.run(['dpkg-deb', '--info', str(deb)], check=True)
    assert deb.read_bytes().startswith(b'!<arch>\n')
    assert b'\r\n' not in (control / 'prerm').read_bytes()

    rpm_root = reset('rpm')
    for name in ['BUILD', 'BUILDROOT', 'RPMS', 'SOURCES', 'SPECS', 'SRPMS']:
        (rpm_root / name).mkdir()
    spec = (source / 'installer' / 'linux.spec').read_text(encoding='utf-8')
    spec = spec.replace('@VERSION@', version).replace('@STAGE@', str(linux.resolve()))
    # RPM %preun gövdesi, DEB prerm ile aynı koruma kurallarını kullanır.
    spec = spec.replace('@REMOVE@', removal.replace('%', '%%'))
    spec_file = rpm_root / 'SPECS' / 'pikselpano.spec'
    spec_file.write_text(spec, encoding='utf-8')
    subprocess.run(['rpmbuild', '-bb', '--define', '_topdir ' + str(rpm_root.resolve()),
                    '--target', 'x86_64-linux', str(spec_file)], check=True)
    rpm = downloads / 'pikselpano-okul-agi-linux-x86_64.rpm'
    shutil.copyfile(next((rpm_root / 'RPMS').rglob('*.rpm')), rpm)
    subprocess.run(['rpm', '-K', str(rpm)], check=True)
    assert rpm.read_bytes().startswith(b'\xed\xab\xee\xdb')
    assert (app / 'KILAVUZ.pdf').read_bytes() == (common / 'KILAVUZ.pdf').read_bytes()
    assert not list(app.glob('*.sh')) and not list(app.glob('*.bat'))
    assert (app / 'node').read_bytes().startswith(b'\x7fELF')

print(json.dumps({'version': version, 'packages': [f.name for f in downloads.iterdir() if f.suffix in ['.exe', '.deb', '.rpm']]}, ensure_ascii=False))
