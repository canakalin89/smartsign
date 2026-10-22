$ErrorActionPreference = 'Stop'
if ($env:GITHUB_ACTIONS -ne 'true') { throw 'Bu kurulum testi yalnızca izole GitHub Actions cihazında çalışır.' }
$appDirectory = Join-Path $env:LOCALAPPDATA 'PikselPano\App'
$dataDirectory = Join-Path $env:LOCALAPPDATA 'PikselPano\OkulAgi'
if (Test-Path -LiteralPath $appDirectory) { throw 'Test başlamadan önce kurulu uygulama bulundu; üzerine yazılmadı.' }
New-Item -ItemType Directory -Path $dataDirectory -Force | Out-Null
Set-Content -LiteralPath (Join-Path $dataDirectory 'kept.txt') -Value 'korunacak'
$setup = Resolve-Path 'output/installers-test/pikselpano-okul-agi-windows-x64.exe'
foreach ($attempt in 1..2) {
    $install = Start-Process -FilePath $setup -ArgumentList '/S' -Wait -PassThru -WindowStyle Hidden
    if ($install.ExitCode -ne 0) { throw "Kurulum başarısız: $($install.ExitCode)" }
    foreach ($file in 'node.exe','server.mjs','Kaldir.exe','KILAVUZ.pdf','PikselPano.vbs') {
        if (!(Test-Path -LiteralPath (Join-Path $appDirectory $file))) { throw "Eksik: $file" }
    }
    if ((& (Join-Path $appDirectory 'node.exe') --version) -ne 'v24.22.1') { throw 'Kurucudaki Node güvenlik sürümü eski' }
    if (!(Test-Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\PikselPanoOkulAgi')) { throw 'Yüklü uygulamalar kaydı yok' }
    if ((Get-Content -LiteralPath (Join-Path $dataDirectory 'kept.txt') -Raw).Trim() -ne 'korunacak') { throw 'Güncelleme veriyi değiştirdi' }
}
$remove = Start-Process -FilePath (Join-Path $appDirectory 'Kaldir.exe') -ArgumentList '/S' -Wait -PassThru -WindowStyle Hidden
if ($remove.ExitCode -ne 0) { throw "Kaldırma başarısız: $($remove.ExitCode)" }
Start-Sleep -Seconds 2
if (Test-Path -LiteralPath (Join-Path $appDirectory 'node.exe')) { throw 'Uygulama kaldırılmadı' }
if ((Get-Content -LiteralPath (Join-Path $dataDirectory 'kept.txt') -Raw).Trim() -ne 'korunacak') { throw 'Kaldırma veriyi sildi' }
if (Test-Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\PikselPanoOkulAgi') { throw 'Kaldırma kaydı kaldı' }
Write-Output 'PASS: Windows kurulum, üzerine kurulum ve veri koruyarak kaldırma'
