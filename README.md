# srg-fv-app

install all npm packages via

> `npm i`

run app via

> `npm run dev`

# srg-fv-server

install all npm packages via

> `npm i`

run the server for development via

> `npm run dev`

run the server in production via

> `npm run build`

> `npm start`

`npm start` runs the compiled files in `out`, so build again after every change.

## Database migrations

Changes to the database are SQL files in `srg-fv-server/db/migrations`, run by [dbmate](https://github.com/amacneil/dbmate). `npm start` and `npm run dev` run new migrations first. If one fails, the server does not start.

Run these in `srg-fv-server`:

> `npm run migrate -- new add_something` creates a new migration

> `npm run migrate -- status` shows which migrations have run

> `npm run migrate` runs new migrations without starting the server

Do not change a migration that has already run in production, add a new one instead.

# Production

`docker-compose.yml` in the root folder runs everything on one Linux machine (2 vCPUs, 4 GB RAM, 40 GB SSD): the website, the API, Keycloak and MySQL. Only the web server can be reached from outside, on ports 80 and 443. It gets the HTTPS certificates by itself.

## First start

1. Install Docker with the Compose plugin and open ports 80 and 443.
2. Create DNS records for the website and the login that point to the machine.
3. Copy `.env.example` to `.env` and fill it in. Keep a copy of `DATA_ENCRYPTION_KEY` somewhere else.
4. Start everything. The first start takes a few minutes because Keycloak creates its tables:

> `docker compose up -d --build`

5. Open `https://<AUTH_DOMAIN>/admin` and log in with the admin from `.env`. Create a permanent admin in the realm `master`, then delete the temporary one.
6. Switch to the realm `srg-fv` and create the users. Every user in this realm can see and edit all members.

## Operation

> `git pull && docker compose up -d --build` installs a new version, database migrations run by themselves

> `docker compose build --pull && docker compose pull --ignore-buildable && docker compose up -d` installs security updates of the images

> `docker compose ps` and `docker compose logs -f server` show the state and the logs

> `docker compose down` stops everything. Never add `-v`, it deletes the database

## Backup

Run this daily, for example with cron, and copy the file to another machine:

> `mkdir -p backups && docker compose exec -T mysql sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" exec mysqldump -u root --single-transaction --databases fv keycloak' | gzip > backups/$(date +%F).sql.gz`

Restoring a backup overwrites the current data:

> `gunzip -c backups/<date>.sql.gz | docker compose exec -T mysql sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" exec mysql -u root'`
