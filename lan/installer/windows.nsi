Unicode true
!include "MUI2.nsh"
!include "x64.nsh"
!include "FileFunc.nsh"
!include "LogicLib.nsh"
!include "WinVer.nsh"
Name "PikselPano Okul Ağı"
OutFile "${OUTPUT}${FILESEP}pikselpano-okul-agi-windows-x64.exe"
InstallDir "$LOCALAPPDATA\PikselPano\App"
RequestExecutionLevel user
SetCompressor /SOLID lzma
BrandingText "PikselPano · Can Akalın"
VIProductVersion "${VERSION}.0"
VIAddVersionKey "ProductName" "PikselPano Okul Ağı"
VIAddVersionKey "ProductVersion" "${VERSION}"
VIAddVersionKey "FileVersion" "${VERSION}"
VIAddVersionKey "FileDescription" "PikselPano Kurulum"
VIAddVersionKey "LegalCopyright" "Can Akalın"
!define MUI_ICON "${PAYLOAD}${FILESEP}pikselpano.ico"
!define MUI_UNICON "${PAYLOAD}${FILESEP}pikselpano.ico"
!define MUI_WELCOMEPAGE_TITLE "PikselPano Okul Ağı kurulumu"
!define MUI_WELCOMEPAGE_TEXT "Panoyu bu bilgisayara kurarak okul ağındaki diğer bilgisayarlardan yönetebilirsiniz.$\r$\n$\r$\nKurulum ve kaldırma, mevcut pano kayıtlarınızı korur. Chrome veya Edge kurulu olmalıdır.$\r$\n$\r$\nBu kurulum yalnızca mevcut Windows kullanıcı hesabı içindir."
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_FUNCTION LaunchPano
!define MUI_FINISHPAGE_RUN_TEXT "PikselPano'yu başlat"
!define MUI_FINISHPAGE_SHOWREADME "$INSTDIR\KILAVUZ.pdf"
!define MUI_FINISHPAGE_SHOWREADME_TEXT "Görselli kılavuzu aç"
!define MUI_FINISHPAGE_SHOWREADME_NOTCHECKED
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!define MUI_UNCONFIRMPAGE_TEXT_TOP "PikselPano uygulaması, kısayolları ve otomatik başlangıç kaydı kaldırılacak.$\r$\n$\r$\nDuyurular, medya, ayarlar ve yerleşim silinmez; yeniden kurduğunuzda geri gelir."
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_UNPAGE_FINISH
!insertmacro MUI_LANGUAGE "Turkish"
!insertmacro MUI_LANGUAGE "English"

Function .onInit
  SetShellVarContext current
  ${IfNot} ${RunningX64}
    MessageBox MB_ICONSTOP "Bu kurulum 64 bit Windows 10 ve üzeri içindir."
    Abort
  ${EndIf}
  ${IfNot} ${AtLeastWin10}
    MessageBox MB_ICONSTOP "Windows 10 veya üzeri gerekir."
    Abort
  ${EndIf}
  InitPluginsDir
  File /oname=$PLUGINSDIR\installer-node.exe "${PAYLOAD}${FILESEP}node.exe"
  File /oname=$PLUGINSDIR\stop-windows.mjs "${SOURCE}${FILESEP}stop-windows.mjs"
  nsExec::ExecToStack '"$PLUGINSDIR\installer-node.exe" "$PLUGINSDIR\stop-windows.mjs"'
  Pop $0
  Pop $1
  ${If} $0 != 0
    MessageBox MB_ICONSTOP "Çalışan pano kapatılamadı. Bilgisayarı yeniden başlatıp kurulumu tekrar açın."
    Abort
  ${EndIf}
FunctionEnd

Section "Kurulum"
  SetOutPath "$INSTDIR"
  File /r "${PAYLOAD}${FILESEP}*"
  WriteUninstaller "$INSTDIR\Kaldir.exe"
  Delete "$SMSTARTUP\PikselPano.vbs"
  CreateShortCut "$SMSTARTUP\PikselPano.lnk" "$SYSDIR\wscript.exe" '"$INSTDIR\PikselPano.vbs"' "$INSTDIR\pikselpano.ico"
  CreateDirectory "$SMPROGRAMS\PikselPano"
  CreateShortCut "$SMPROGRAMS\PikselPano\PikselPano.lnk" "$SYSDIR\wscript.exe" '"$INSTDIR\PikselPano.vbs"' "$INSTDIR\pikselpano.ico"
  CreateShortCut "$SMPROGRAMS\PikselPano\Kurulum Kılavuzu.lnk" "$INSTDIR\KILAVUZ.pdf"
  CreateShortCut "$SMPROGRAMS\PikselPano\PikselPano'yu Kaldır.lnk" "$INSTDIR\Kaldir.exe"
  CreateShortCut "$DESKTOP\PikselPano.lnk" "$SYSDIR\wscript.exe" '"$INSTDIR\PikselPano.vbs"' "$INSTDIR\pikselpano.ico"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\PikselPanoOkulAgi" "DisplayName" "PikselPano Okul Ağı"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\PikselPanoOkulAgi" "UninstallString" '$\"$INSTDIR\Kaldir.exe$\"'
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\PikselPanoOkulAgi" "QuietUninstallString" '$\"$INSTDIR\Kaldir.exe$\" /S'
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\PikselPanoOkulAgi" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\PikselPanoOkulAgi" "Publisher" "Can Akalın"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\PikselPanoOkulAgi" "DisplayIcon" "$INSTDIR\pikselpano.ico"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\PikselPanoOkulAgi" "URLInfoAbout" "https://www.pikselpano.com/okul-agi"
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\PikselPanoOkulAgi" "NoModify" 1
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\PikselPanoOkulAgi" "NoRepair" 1
SectionEnd

Function LaunchPano
  Exec '"$SYSDIR\wscript.exe" "$INSTDIR\PikselPano.vbs"'
FunctionEnd

Function un.onInit
  SetShellVarContext current
  ${If} $INSTDIR != "$LOCALAPPDATA\PikselPano\App"
    MessageBox MB_ICONSTOP "Kurulum yolu doğrulanamadı; hiçbir dosya silinmedi."
    Abort
  ${EndIf}
  nsExec::ExecToStack '"$INSTDIR\node.exe" "$INSTDIR\stop-windows.mjs"'
  Pop $0
  Pop $1
  ${If} $0 != 0
    MessageBox MB_ICONSTOP "Çalışan pano kapatılamadı. Bilgisayarı yeniden başlatıp kaldırmayı tekrar deneyin."
    Abort
  ${EndIf}
FunctionEnd

Section "Uninstall"
  Delete "$SMSTARTUP\PikselPano.vbs"
  Delete "$SMSTARTUP\PikselPano.lnk"
  Delete "$DESKTOP\PikselPano.lnk"
  Delete "$SMPROGRAMS\PikselPano\PikselPano.lnk"
  Delete "$SMPROGRAMS\PikselPano\Kurulum Kılavuzu.lnk"
  Delete "$SMPROGRAMS\PikselPano\PikselPano'yu Kaldır.lnk"
  RMDir "$SMPROGRAMS\PikselPano"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\PikselPanoOkulAgi"
  ; Yalnızca doğrulanmış uygulama klasörü; OkulAgi kardeş klasörüne dokunulmaz.
  RMDir /r "$INSTDIR"
SectionEnd
