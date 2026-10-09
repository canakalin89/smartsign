#!/bin/sh
set -eu
# Güncellemede yalnızca çalışan başlatıcı durur; başlangıç kaydı son kaldırmada temizlenir.
pkill -TERM -f '^/opt/pikselpano-okul-agi/node /opt/pikselpano-okul-agi/launcher.mjs( --register)?$' || [ "$?" -eq 1 ]
sleep 6
if [ "${1:-}" = remove ] || [ "${1:-}" = 0 ]; then
    getent passwd | while IFS=: read -r user password uid gid info user_directory shell; do
        case "$user_directory" in /*) ;; *) continue ;; esac
        entry="$user_directory/.config/autostart/pikselpano.desktop"
        if [ -f "$entry" ] && grep -Fq '/opt/pikselpano-okul-agi/launcher.mjs' "$entry"; then
            rm -f -- "$entry"
        fi
    done
fi
# Kullanıcıların PikselPano/OkulAgi verileri ve özel XDG dizinleri hiçbir zaman silinmez.
