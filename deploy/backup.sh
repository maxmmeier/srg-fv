#!/bin/bash
# Saves the databases of the app and Keycloak to backups/<date>.sql.gz
set -euo pipefail
cd "$(dirname "$0")/.."

mkdir -p backups
file="backups/$(date +%F).sql.gz"

# Only a complete backup gets the final name
trap 'rm -f "$file.tmp"' EXIT
docker compose exec -T mysql sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" exec mysqldump -u root --single-transaction --databases fv keycloak' | gzip > "$file.tmp"
mv "$file.tmp" "$file"
