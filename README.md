# Melinda Potondi

The web shop of a Hungarian ceramics maker: a [Vendure](https://www.vendure.io/) 3.9 backend and a
SvelteKit storefront, with Barion payment and delivery to Foxpost parcel lockers or to the door.

## Layout

| Path | What it is |
| --- | --- |
| [`vendure/`](vendure/README.md) | Backend: shop and admin APIs, worker, dashboard, demo shop data |
| [`melindapotondi.eu/`](melindapotondi.eu/README.md) | Storefront (SvelteKit), including the e2e test |
| `iac/postgresql/` | Local Postgres 16 in Docker |

## Prerequisites

- Node.js 24 (22.18 or a later 22.x also works) and npm
- Docker with Docker Compose
- To test payments: a Barion sandbox shop

## First-time setup

1. Install the dependencies, from the repo root:

   ```sh
   (cd vendure && npm install)
   (cd melindapotondi.eu && npm install)
   ```

2. Copy `vendure/.env.example` to `vendure/.env` and fill it in. For local work use `APP_ENV=dev`,
   `PORT=3000`, `DB_HOST=localhost`, `DB_PORT=6543` and `DB_SCHEMA=public`, and choose the other
   database and superadmin values yourself. The database container reads the same file.
3. Start the database and create the demo shop:

   ```sh
   (cd iac/postgresql && docker compose up -d)
   (cd vendure && npm run dev:setup)
   ```

`dev:setup` **deletes the local database and the uploaded images** before it seeds the shop. To start
over later, stop the Vendure dev server and run it again.

## Daily start

```sh
(cd iac/postgresql && docker compose up -d)
(cd vendure && npm run dev)            # keeps running
(cd melindapotondi.eu && npm run dev)  # in a second terminal
```

The shop is on <http://localhost:5174>, the dashboard on <http://localhost:5173/dashboard>.

**Barion:** orders are only marked as paid if Barion can reach Vendure, so local payments need a tunnel to port 3000.
See [the Barion plugin's README](vendure/src/plugins/vendure-barion/README.md).

**End-to-end test:** `npm run e2e` in `melindapotondi.eu/` starts its own servers and pays in the Barion sandbox.
Read [the storefront's README](melindapotondi.eu/README.md#end-to-end-test) first: failed runs use up the sandbox wallet.

## Ports

| Port | Used by |
| --- | --- |
| 3000 | Vendure server (`/shop-api`, `/admin-api`) |
| 5173 | Vendure dashboard in development |
| 5174 | Storefront in development |
| 3050 | Vendure started by the e2e test (SQLite) |
| 5175 | Storefront started by the e2e test |
| 6543 | Postgres (`DB_PORT`) |
