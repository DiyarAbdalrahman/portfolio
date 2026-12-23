# Runs on the server. Reads the site as a tar file on stdin.
set -e
SITE=/var/www/portfolio
AVAILABLE=/etc/nginx/sites-available/diyarabubakr.tech
ENABLED=/etc/nginx/sites-enabled/diyarabubakr.tech
mkdir -p "$SITE"
tar -xzf - --no-same-owner -C "$SITE"
find "$SITE" -type d -exec chmod 755 {} +
find "$SITE" -type f -exec chmod 644 {} +
# First run only: later runs keep the HTTPS lines certbot adds to this file.
if [ ! -e "$AVAILABLE" ]; then mv "$SITE/.nginx.conf" "$AVAILABLE"; else rm -f "$SITE/.nginx.conf"; fi
NEW=no
if [ ! -e "$ENABLED" ]; then ln -s "$AVAILABLE" "$ENABLED"; NEW=yes; fi
if nginx -t; then
  systemctl reload nginx
  echo "DONE: portfolio files are in place and nginx is running with them."
else
  if [ "$NEW" = yes ]; then rm -f "$ENABLED"; fi
  echo "STOPPED: nginx rejected the config, so it was not reloaded. The sites already running are unaffected."
  exit 1
fi
