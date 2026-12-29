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

`docker-compose.yml` in the root folder runs everything on one Linux machine (2 vCPUs, 4 GB RAM, 40 GB SSD): the website, the API, Keycloak and MySQL. Only the web server can be reached from outside, on ports 80 and 443. The admin console of Keycloak is blocked there and needs an SSH tunnel. The web server gets the HTTPS certificates by itself.

## First start

1. Install Docker with the Compose plugin and open ports 80 and 443.
2. Create DNS records for the website and the login that point to the machine.
3. Copy `.env.example` to `.env` and fill it in. Keep a copy of `DATA_ENCRYPTION_KEY` somewhere else.
4. Limit the system log, which also contains the logs of the containers, to 14 days. The privacy policy promises this. The setting applies to all logs of the machine and turns off the copy in `/var/log/syslog` and `/var/log/auth.log`, so tools like fail2ban have to read the system log (journal) instead:

> `sudo install -D -m 644 deploy/journald.conf /etc/systemd/journald.conf.d/srg-fv.conf && sudo systemctl restart systemd-journald`

5. Start everything. The first start takes a few minutes because Keycloak creates its tables:

> `docker compose up -d --build`

6. Open an SSH tunnel from your computer and keep it open. Then open `http://localhost:8081/admin` and log in with the admin from `.env`:

> `ssh -L 8081:localhost:8081 <user>@<server>`

7. Create a permanent admin in the realm `master` with the role `admin` and the required action **Configure OTP**. Log in with it, then delete the temporary admin. In `master`, also turn on **Realm settings > Security defenses > Brute force detection**, because the login itself can still be reached from outside.
8. Switch to the realm `srg-fv` and create the users. Every user in this realm can see and edit all members.

## Operation

> `git pull && docker compose up -d --build` installs a new version, database migrations run by themselves

> `docker compose build --pull && docker compose pull --ignore-buildable && docker compose up -d` installs security updates of the images

> `docker compose ps` and `docker compose logs -f server` show the state and the logs

> `docker compose down` stops everything. Never add `-v`, it deletes the database

## Backup

This saves both databases to `backups/<date>.sql.gz`:

> `bash deploy/backup.sh`

Backups are deleted after 90 days, as the privacy policy promises. Run it daily and copy the file to another machine, where old copies have to be deleted after 90 days as well. For example, this line in `crontab -e` runs it at 3 a.m., with the path to this folder adjusted:

> `0 3 * * * bash /path/to/srg-fv/deploy/backup.sh`

Restoring a backup overwrites the current data:

> `gunzip -c backups/<date>.sql.gz | docker compose exec -T mysql sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" exec mysql -u root'`
