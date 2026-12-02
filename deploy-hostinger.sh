#!/usr/bin/env bash
set -euo pipefail

echo "==> Installing PHP dependencies (production)..."
composer install --no-dev --optimize-autoloader

echo "==> Installing Node dependencies and building Vite assets..."
npm ci
npm run build

if [ ! -f .env ]; then
  echo "WARNING: .env file not found. Upload deploy-ready/env.production.txt as .env before running migrations."
  exit 1
fi

echo "==> Running database migrations..."
php artisan migrate --force

echo "==> Linking public storage..."
rm -f public/storage public/hot
php artisan storage:link

echo "==> Caching config, routes, and views..."
php artisan config:cache
php artisan route:cache
php artisan view:cache

echo "==> Hostinger deployment complete."
