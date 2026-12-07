#!/bin/sh
# Runs every time the server starts on Render (or any Docker host).
set -e

# Render tells the app which port to listen on.
PORT="${PORT:-10000}"
sed -i "s/^Listen .*/Listen ${PORT}/" /etc/apache2/ports.conf
sed -i "s/<VirtualHost \*:[0-9]*>/<VirtualHost *:${PORT}>/" /etc/apache2/sites-available/000-default.conf

# Render can generate a random secret for APP_KEY. Laravel wants it in its own
# "base64:..." form, so a plain secret is turned into one (always the same result).
if [ -n "$APP_KEY" ] && [ "${APP_KEY#base64:}" = "$APP_KEY" ]; then
  APP_KEY="$(php -r 'echo "base64:".base64_encode(hash("sha256", getenv("APP_KEY"), true));')"
  export APP_KEY
fi

# Use the address Render gave this service unless APP_URL was set by hand.
if [ -z "$APP_URL" ] && [ -n "$RENDER_EXTERNAL_URL" ]; then
  export APP_URL="$RENDER_EXTERNAL_URL"
fi

# Create or update the database tables, add the first admin and starter menu
# (both are safe to repeat), then start the web server.
php artisan migrate --force
php artisan db:seed --force
php artisan storage:link 2>/dev/null || true
php artisan config:cache
php artisan route:cache
chown -R www-data:www-data storage bootstrap/cache

exec apache2-foreground
