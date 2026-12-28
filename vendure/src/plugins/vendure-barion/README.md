# Vendure Barion Plugin

Integrates the [Barion](https://www.barion.com/) payment gateway with Vendure.

## How it works

1. `initiateBarionPayment` (shop API) moves the active order to `ArrangingPayment`, starts a Barion
   payment and returns its `gatewayUrl`. It adds no Vendure payment: the order stays the customer's
   active order until it is really paid.
2. The storefront redirects to `gatewayUrl`. Afterwards Barion sends the customer back to
   `redirectUrl` with `orderCode` and `paymentId` in the query string.
3. The return page calls `syncBarionPayment(orderCode, paymentId)`, which asks Barion for the result:
   - `SETTLED`: a settled `barion` payment was added and the order is `PaymentSettled` (or it was
     paid already).
   - `PENDING`: no final result yet, ask again. Nothing was changed. Barion allows one query per
     payment every 5 seconds, so asking more often only repeats the previous answer.
   - `FAILED`: cancelled, failed or expired. Nothing was changed; to let the customer edit the
     cart again, transition the order back to `AddingItems`.
4. Barion also calls `callbackUrl` (`POST /payments/barion/callback`), which runs the same sync.
   This settles the order of a customer who pays and closes the browser. The two can arrive in any
   order.

The payment handler checks everything with Barion again before it accepts a payment, because the
shop API's `addPaymentToOrder` is public: the payment must have succeeded, belong to the order, and
match its total and currency.

### Manual refunds

If a payment succeeds but cannot be accepted (the cart was changed in the meantime, or the order was
already paid with another payment) the order is left alone and the server logs an error starting with
`MANUAL REFUND NEEDED`. Refund the customer in Barion.

## Configuration

The plugin is initialized in `vendure-config.ts` from environment variables:

| Env var                | Description                                              | Default                                       |
| ---------------------- | -------------------------------------------------------- | --------------------------------------------- |
| `BARION_POS_KEY`       | POS key of the Barion shop                               |                                               |
| `BARION_PAYEE_EMAIL`   | Payee email for the transaction                          |                                               |
| `BARION_SANDBOX`       | `"true"` to use `api.test.barion.com`                    | `false`                                       |
| `BARION_CALLBACK_URL`  | Public URL Barion calls with payment state updates (IPN) | `http://localhost:3000/payments/barion/callback` |
| `BARION_REDIRECT_URL`  | URL the customer is redirected to after paying           | `http://localhost:5174/checkout/barion-return`  |

## Local development

No tunnel is needed: Barion cannot reach `localhost`, but the return page settles the order. Only to
test the callback itself, expose port 3000 and set `BARION_CALLBACK_URL` to the public address:

```sh
npx localtunnel --port 3000
```
