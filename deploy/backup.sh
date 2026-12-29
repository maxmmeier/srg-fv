#!/bin/bash
# Saves the databases of the app and Keycloak to backups/<date>.sql.gz and
# deletes backups after 90 days, as promised in the privacy policy (Privacy.tsx)
set -euo pipefail
cd "$(dirname "$0")/.."

# Only the user who runs this can read the backups
umask 077
mkdir -p backups
chmod 700 backups
file="backups/$(date +%F).sql.gz"

# Only a complete backup gets the final name
trap 'rm -f "$file.tmp"' EXIT
docker compose exec -T mysql sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" exec mysqldump -u root --single-transaction --databases fv keycloak' | gzip > "$file.tmp"
mv "$file.tmp" "$file"

find backups -maxdepth 1 -type f -name '????-??-??.sql.gz' -mtime +89 -delete
