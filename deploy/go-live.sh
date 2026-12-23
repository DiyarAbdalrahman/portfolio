#!/bin/bash
# Run from your own computer: bash deploy/go-live.sh
# The server address lives in deploy/server.local, which is not in git.
# Run it again any time to publish changes.
set -e
cd "$(dirname "$0")/.."
SERVER="${1:-$(cat deploy/server.local 2>/dev/null || true)}"
[ -n "$SERVER" ] || { echo "Put user@server in deploy/server.local, or pass it as the first argument."; exit 1; }
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
cp -R index.html style.css app.js robots.txt sitemap.xml img "$TMP/"
cp deploy/diyarabubakr.tech.conf "$TMP/.nginx.conf"
find "$TMP" -name .DS_Store -delete
COPYFILE_DISABLE=1 tar --no-xattrs -czf - -C "$TMP" . | ssh "$SERVER" "$(cat deploy/remote-setup.sh)"
