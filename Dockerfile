# syntax=docker/dockerfile:1.7

# ==============================================================================
# Stage 1: Base PHP 8.3 runtime with PostgreSQL & Redis extensions
# ==============================================================================
FROM php:8.3-fpm-alpine AS php-base

COPY --from=mlocati/php-extension-installer:2 /usr/bin/install-php-extensions /usr/local/bin/

RUN apk add --no-cache \
    bash \
    curl \
    gettext \
    postgresql-client \
    unzip \
    zip \
    && install-php-extensions \
        bcmath \
        intl \
        mbstring \
        opcache \
        pcntl \
        pdo_pgsql \
        pgsql \
        zip \
    && rm -rf /var/cache/apk/*

COPY --from=composer:2.8 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

# ==============================================================================
# Stage 2: Local Development stage (PHP + Composer + Node for artisan/queue)
# ==============================================================================
FROM php-base AS development

RUN apk add --no-cache nodejs npm nginx \
    && mkdir -p /run/nginx /etc/nginx/templates

COPY docker/nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

EXPOSE 8080

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]

# ==============================================================================
# Stage 3: Composer production dependencies
# ==============================================================================
FROM composer:2.8 AS composer-builder

WORKDIR /app

COPY composer.json composer.lock ./
RUN composer install \
    --no-dev \
    --no-interaction \
    --prefer-dist \
    --optimize-autoloader \
    --no-scripts

# ==============================================================================
# Stage 4: Frontend Vite + React + TypeScript + Tailwind production build
# ==============================================================================
FROM node:22-alpine AS frontend-builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY tsconfig.json vite.config.ts tailwind.config.js postcss.config.js ./
COPY resources ./resources
COPY public ./public

RUN npm run build

# ==============================================================================
# Stage 5: Production image (Render / Railway ready)
# ==============================================================================
FROM php-base AS production

RUN apk add --no-cache nginx \
    && mkdir -p /run/nginx /etc/nginx/templates

COPY docker/php/php.ini /usr/local/etc/php/conf.d/99-flowcrm.ini
COPY docker/php/www.conf /usr/local/etc/php-fpm.d/zz-flowcrm.conf
COPY docker/nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

COPY --chown=www-data:www-data . /var/www/html
COPY --from=composer-builder --chown=www-data:www-data /app/vendor /var/www/html/vendor
COPY --from=frontend-builder --chown=www-data:www-data /app/public/build /var/www/html/public/build

RUN rm -f /var/www/html/bootstrap/cache/*.php \
    && php artisan package:discover --ansi

ENV APP_ENV=production \
    APP_DEBUG=false \
    PORT=8080 \
    APP_ROLE=web

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
    CMD curl -fsS "http://127.0.0.1:${PORT}/up" || exit 1

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
