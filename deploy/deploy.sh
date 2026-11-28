#!/usr/bin/env bash
# FR-33 deploy on the EC2 host: pull, install, build, migrate, then restart.
# Run from the app directory as the app user:  ./deploy/deploy.sh
set -euo pipefail
cd "$(dirname "$0")/.."

git fetch --quiet origin main
git reset --hard origin/main
npm ci
npm run build
npm run db:migrate        # migrations run before the new code takes traffic
pm2 startOrReload deploy/ecosystem.config.cjs --env production
pm2 save
echo "deployed $(git rev-parse --short HEAD)"
