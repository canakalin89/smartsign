#!/bin/sh
set -eu
cd "$(dirname "$0")"
chmod +x ./node
./node launcher.mjs --install
