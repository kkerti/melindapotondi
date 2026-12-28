import { expect, test, type APIRequestContext } from '@playwright/test';

// Published Barion sandbox test card: https://docs.barion.com/Sandbox
const CARD = { number: '4444888888885559', expiry: '1230', cvc: '123', name: 'Teszt Elek' };
const EMAIL = 'teszt.elek@example.com';

const VENDURE = process.env.E2E_TARGET === 'dev' ? 'http://localhost:3000' : 'http://localhost:3050';

/**
 * Stands in for Barion's IPN, the callback that makes Vendure settle the payment: Barion cannot
 * reach localhost. Sends the same request to the same endpoint. Vendure still asks Barion itself
 * whether the payment succeeded.
 */
async function sendBarionCallback(request: APIRequestContext, returnUrl: URL) {
	const params = returnUrl.searchParams;
	const response = await request.post(`${VENDURE}/payments/barion/callback`, {
		params: { orderCode: params.get('orderCode')! },
		form: { PaymentId: params.get('paymentId')! }
	});
	expect(response.status()).toBe(200);
}

test('buy a product and pay with Barion', async ({ page }) => {
	// Home. Once this page is idle it is hydrated, and so is every page reached by its links.
	await page.goto('/', { waitUntil: 'networkidle' });
	await page.getByRole('link', { name: 'Eszpresszó csésze' }).click();

	// Product
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Eszpresszó csésze');
	await page.getByRole('button', { name: 'Kosárba' }).click();

	// Drawer
	const drawer = page.getByRole('dialog', { name: 'Kosár' });
	await expect(drawer).toContainText('Eszpresszó csésze');
	await expect(drawer).toContainText('5 900 Ft');
	await drawer.getByRole('link', { name: 'Tovább a kosárhoz' }).click();

	// Cart
	await expect(page).toHaveURL('/cart');
	await expect(page.getByRole('main')).toContainText('Eszpresszó csésze');
	await page.getByRole('link', { name: 'Tovább a pénztárhoz' }).click();

	// Checkout
	await expect(page).toHaveURL('/checkout');
	await page.getByLabel('Vezetéknév').fill('Teszt');
	await page.getByLabel('Keresztnév').fill('Elek');
	await page.getByLabel('E-mail').fill(EMAIL);
	await page.getByLabel('Telefonszám').fill('+36 30 123 4567');
	await page.getByLabel('Irányítószám').fill('1011');
	await page.getByLabel('Település').fill('Budapest');
	await page.getByLabel('Utca, házszám').fill('Fő utca 1.');
	await page.getByRole('radio', { name: 'Házhozszállítás' }).check();
	await expect(page.getByRole('complementary')).toContainText('8 390 Ft');

	// PAYMENT STARTS HERE
	await page.getByRole('button', { name: 'Fizetés Barionnal' }).click();

	// Barion's own page. Only ever the sandbox.
	await page.waitForURL(/^https:\/\/[\w.]*test\.barion\.com\//, { timeout: 30_000 });
	await page.locator('#EmailAddress').fill(EMAIL);
	await page.locator('#CardNumber').fill(CARD.number);
	await page.locator('#CardExpiration').fill(CARD.expiry);
	await page.locator('#CardCVC').fill(CARD.cvc);
	await page.locator('#CardHolderName').fill(CARD.name);
	await page.locator('#StartGuestPayment').click();

	// Back in the shop. The return page waits until Vendure has settled the payment. If Barion could
	// call Vendure itself, through a tunnel, that may have happened already.
	await page.waitForURL(/^http:\/\/localhost:\d+\/(checkout\/barion-return|order\/)/, {
		timeout: 60_000
	});
	const returnUrl = new URL(page.url());
	if (returnUrl.pathname === '/checkout/barion-return') {
		await sendBarionCallback(page.request, returnUrl);
	}

	await page.waitForURL('/order/*', { timeout: 60_000 });
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Köszönjük a rendelésed!');
	const order = page.getByRole('main');
	await expect(order).toContainText('Kifizetve');
	await expect(order).toContainText('1 × Eszpresszó csésze');
	await expect(order).toContainText('8 390 Ft');
});
