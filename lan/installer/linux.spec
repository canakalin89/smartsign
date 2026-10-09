%global __os_install_post %{nil}
%global debug_package %{nil}
%define _binary_payload w9.gzdio
Name: pikselpano-okul-agi
Version: @VERSION@
Release: 1
Summary: Okul ağından yönetilen dijital pano
License: Proprietary
URL: https://www.pikselpano.com/okul-agi
BuildArch: x86_64
AutoReqProv: no
Requires: glibc >= 2.28
Requires: libstdc++.so.6(GLIBCXX_3.4.25)(64bit)
Requires: /bin/sh, /usr/bin/pkill, /usr/bin/getent, /usr/bin/grep, /usr/bin/sleep, /usr/bin/rm

%description
Tam ekran pano, kalıcı içerik ve aynı okul ağından şifreli yönetim.
Kaldırma kullanıcıların pano verilerini silmez.

%prep

%build

%install
mkdir -p "%{buildroot}"
cp -a "@STAGE@/opt" "%{buildroot}/"
cp -a "@STAGE@/usr" "%{buildroot}/"

%preun
@REMOVE@

%pre
if [ "$1" -gt 1 ]; then
    pkill -TERM -f '^/opt/pikselpano-okul-agi/node /opt/pikselpano-okul-agi/launcher.mjs( --register)?$' || [ "$?" -eq 1 ]
    sleep 6
fi

%files
/opt/pikselpano-okul-agi
/usr/share/applications/pikselpano-okul-agi.desktop
/usr/share/icons/hicolor/512x512/apps/pikselpano-okul-agi.png
