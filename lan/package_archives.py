"""Node çalışma zamanını ve hazır web derlemesini dağıtım arşivine alır."""
import io
import pathlib
import sys
import tarfile
import zipfile

common, windows_node, linux_archive, downloads, source = map(pathlib.Path, sys.argv[1:])
files = [(file.relative_to(common).as_posix(), file.read_bytes()) for file in common.rglob('*') if file.is_file()]
with tarfile.open(linux_archive, 'r:gz') as runtime:
    node_member = next(member for member in runtime.getmembers() if member.name.endswith('/bin/node'))
    linux_node = runtime.extractfile(node_member).read()
    license_member = next(member for member in runtime.getmembers() if member.name.endswith('/LICENSE'))
    node_license = runtime.extractfile(license_member).read()

with zipfile.ZipFile(downloads / 'pikselpano-okul-agi-windows-x64.zip', 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as archive:
    for name, data in files + [('node.exe', windows_node.read_bytes()), ('NODE-LICENSE.txt', node_license)]:
        archive.writestr('PikselPano-OkulAgi/' + name, data)
    for name in ['Kur.bat', 'Baslat.bat']:
        archive.writestr('PikselPano-OkulAgi/' + name, (source / name).read_bytes().replace(b'\r\n', b'\n').replace(b'\n', b'\r\n'))

with tarfile.open(downloads / 'pikselpano-okul-agi-linux-x64.tar.gz', 'w:gz', compresslevel=6) as archive:
    for name, data in files + [('node', linux_node), ('NODE-LICENSE.txt', node_license)] + [(name, (source / name).read_bytes().replace(b'\r\n', b'\n')) for name in ['Kur.sh', 'Baslat.sh']]:
        member = tarfile.TarInfo('PikselPano-OkulAgi/' + name)
        member.size = len(data)
        member.mode = 0o755 if name in ['node', 'Kur.sh', 'Baslat.sh'] else 0o644
        archive.addfile(member, io.BytesIO(data))

with zipfile.ZipFile(downloads / 'pikselpano-okul-agi-windows-x64.zip') as archive:
    assert archive.testzip() is None, 'Windows arşivi bozuk'
    assert archive.read('PikselPano-OkulAgi/node.exe').startswith(b'MZ')
    assert archive.read('PikselPano-OkulAgi/Kur.bat').startswith(b'@echo off')
    assert archive.read('PikselPano-OkulAgi/server.mjs')
    assert archive.read('PikselPano-OkulAgi/web/index.html')
    assert archive.read('PikselPano-OkulAgi/KILAVUZ.pdf') == (common / 'KILAVUZ.pdf').read_bytes()
    assert archive.read('PikselPano-OkulAgi/KILAVUZ.pdf').startswith(b'%PDF-')
    assert not any('/downloads/' in name for name in archive.namelist()), 'Paket içinde yeniden paket var'
with tarfile.open(downloads / 'pikselpano-okul-agi-linux-x64.tar.gz', 'r:gz') as archive:
    for name in ['node', 'Kur.sh', 'Baslat.sh']:
        member = archive.getmember('PikselPano-OkulAgi/' + name)
        assert member.mode == 0o755, f'{name} çalıştırılabilir değil'
    assert archive.extractfile('PikselPano-OkulAgi/node').read(4) == b'\x7fELF'
    assert b'\r\n' not in archive.extractfile('PikselPano-OkulAgi/Kur.sh').read()
    assert archive.getmember('PikselPano-OkulAgi/web/index.html').size > 0
    assert archive.extractfile('PikselPano-OkulAgi/KILAVUZ.pdf').read() == (common / 'KILAVUZ.pdf').read_bytes()
    assert not any('/downloads/' in member.name for member in archive.getmembers())

for archive in sorted(downloads.iterdir()):
    print(f'{archive.name}: {archive.stat().st_size / 1024 / 1024:.1f} MB')
