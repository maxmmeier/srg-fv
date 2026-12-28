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
