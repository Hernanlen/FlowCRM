#!/usr/bin/env sh
set -eu

export PORT="${PORT:-8080}"
ROLE="${APP_ROLE:-web}"

if [ -z "${APP_DOMAIN:-}" ]; then
    if [ -n "${RENDER_EXTERNAL_HOSTNAME:-}" ]; then
        export APP_DOMAIN="$RENDER_EXTERNAL_HOSTNAME"
    elif [ -n "${RAILWAY_PUBLIC_DOMAIN:-}" ]; then
        export APP_DOMAIN="$RAILWAY_PUBLIC_DOMAIN"
    else
        export APP_DOMAIN="app.flowcrm.io"
    fi
fi

if [ -z "${APP_URL:-}" ]; then
    if [ -n "${RENDER_EXTERNAL_URL:-}" ]; then
        export APP_URL="$RENDER_EXTERNAL_URL"
    elif [ -n "${RAILWAY_PUBLIC_DOMAIN:-}" ]; then
        export APP_URL="https://${RAILWAY_PUBLIC_DOMAIN}"
    fi
fi

if [ -n "${APP_KEY:-}" ]; then
    APP_KEY="$(php -r '
        $k = getenv("APP_KEY") ?: "";
        if (str_starts_with($k, "base64:")) {
            $decoded = base64_decode(substr($k, 7), true);
            if ($decoded !== false && strlen($decoded) === 32) {
                echo $k;
                exit(0);
            }
        }
        if (strlen($k) === 32) {
            echo $k;
            exit(0);
        }
        echo "base64:" . base64_encode(hash("sha256", $k, true));
    ')"
    export APP_KEY
fi

mkdir -p \
    /var/www/html/storage/app/private \
    /var/www/html/storage/app/public \
    /var/www/html/storage/framework/cache/data \
    /var/www/html/storage/framework/sessions \
    /var/www/html/storage/framework/views \
    /var/www/html/storage/logs \
    /var/www/html/bootstrap/cache

chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache

if [ "${APP_ENV:-production}" = "local" ]; then
    if [ ! -f /var/www/html/.env ] && [ -f /var/www/html/.env.example ]; then
        cp /var/www/html/.env.example /var/www/html/.env
    fi

    if [ ! -f /var/www/html/vendor/autoload.php ] && command -v composer >/dev/null 2>&1; then
        composer install --no-interaction --prefer-dist
    fi

    if [ -f /var/www/html/.env ] && ! grep -qE '^APP_KEY=base64:' /var/www/html/.env; then
        php artisan key:generate --force --no-interaction
    fi
fi

if [ "${APP_ENV:-production}" = "production" ] && [ -n "${APP_KEY:-}" ]; then
    php artisan config:cache
    php artisan route:cache
    php artisan view:cache
fi

if [ "${RUN_MIGRATIONS:-false}" = "true" ]; then
    php artisan migrate --force
fi

if [ "${SEED_DEMO:-false}" = "true" ]; then
    USER_COUNT="$(php -r 'require "/var/www/html/vendor/autoload.php"; $app = require "/var/www/html/bootstrap/app.php"; $app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap(); echo App\Models\User::count();' 2>/dev/null || echo "1")"
    if [ "$USER_COUNT" = "0" ]; then
        php artisan db:seed --force
    fi
fi

chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache

if [ "$ROLE" = "worker" ]; then
    exec php artisan queue:work "${QUEUE_CONNECTION:-redis}" \
        --sleep="${QUEUE_SLEEP:-3}" \
        --tries="${QUEUE_TRIES:-3}" \
        --max-time="${QUEUE_MAX_TIME:-3600}" \
        --timeout="${QUEUE_TIMEOUT:-120}" \
        --verbose
fi

if [ "$ROLE" = "scheduler" ]; then
    exec php artisan schedule:work
fi

if [ "${EMBED_WORKER:-false}" = "true" ]; then
    php artisan queue:work "${QUEUE_CONNECTION:-redis}" \
        --sleep="${QUEUE_SLEEP:-3}" \
        --tries="${QUEUE_TRIES:-3}" \
        --max-time="${QUEUE_MAX_TIME:-3600}" \
        --timeout="${QUEUE_TIMEOUT:-120}" &
fi

envsubst '${PORT} ${APP_DOMAIN}' < /etc/nginx/templates/default.conf.template > /etc/nginx/http.d/default.conf

php-fpm -D
exec nginx -g 'daemon off;'
