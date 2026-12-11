#!/usr/bin/env bash
set -euo pipefail

# This deployment script must never silently migrate the local SQLite fallback.
if [[ "${RENDER:-}" != "true" ]]; then
  echo "This build script is intended for Render deployments only; refusing to run locally." >&2
  exit 1
fi

case "${DATABASE_URL:-}" in
  postgres://*|postgresql://*) ;;
  *)
    echo "Render build requires DATABASE_URL to point to PostgreSQL; refusing to build or migrate." >&2
    exit 1
    ;;
esac

python -m pip install -r requirements.txt
python manage.py collectstatic --no-input
python manage.py migrate --noinput
