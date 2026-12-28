# Melinda Potondi storefront

The Hungarian web shop for Melinda Potondi's ceramics: catalogue, cart, checkout with Foxpost or home
delivery, and Barion payment. SvelteKit with remote functions and Tailwind, on top of the Vendure
server in `../vendure`. Only the SvelteKit server talks to Vendure, never the browser.

## Environment variables

| Name | Meaning |
|---|---|
| `VENDURE_SHOP_API_URL` | Vendure's shop API. Default: `http://localhost:3000/shop-api` |

For development, copy `.env.example` to `.env` if you need another value.

## Development

Start Vendure on port 3000 first (see `../vendure/README.md`), then:

```sh
npm install
npm run dev      # http://localhost:5174
npm run check    # types
npm run codegen  # after changing a query or the Vendure schema; needs Vendure on port 3000
```

The port is fixed, because Barion sends customers back to it. `codegen` writes
`src/lib/server/gql/`, which is committed.

## End-to-end test

One Playwright test buys a product and pays in the Barion sandbox. It needs Google Chrome.

```sh
npm run e2e      # starts its own Vendure (3050, fresh SQLite) and a production build (5175)
npm run e2e:dev  # starts nothing: uses the running dev stack (5174 and 3000), leaves an order in it
```

Barion cannot call back to localhost, so the test sends Barion's callback to Vendure itself. With
`e2e:dev` and a tunnel to the dev stack (`BARION_CALLBACK_URL`), Barion's own callback may arrive first.
The test then skips its own.

**Every payment that is started but not paid reserves fees in the sandbox wallet for 30 minutes.**
When the wallet is empty, Barion answers `FacilitatorDoesntHaveEnoughMoney` and no payment can start.
So do not run a failing test again and again: read the trace in `test-results/` first.

## Deployment

```sh
npm run build
PORT=3001 ORIGIN=https://shop.example.com VENDURE_SHOP_API_URL=http://localhost:3000/shop-api node build
```

- `ORIGIN`: the public address of the shop. Set it behind a proxy, otherwise SvelteKit can refuse form
  posts (cart, checkout) as cross-site.
- `PORT`: 3000 by default, which is also Vendure's port. `HOST` is `0.0.0.0` by default.
- `VENDURE_SHOP_API_URL`: read when the server starts, so one build works everywhere.
- Serve the shop over HTTPS: its cookies are `Secure` in production.
- In Vendure, set `BARION_REDIRECT_URL` to `<ORIGIN>/checkout/barion-return`, and `BARION_CALLBACK_URL`
  to an address of Vendure that Barion can reach: orders are only marked as paid by that callback.
- Deploy Vendure first when its schema has changed.
