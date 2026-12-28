import { expect, test } from '@playwright/test';

// Published Barion sandbox test card: https://docs.barion.com/Sandbox
const CARD = { number: '4444888888885559', expiry: '1230', cvc: '123', name: 'Teszt Elek' };
const EMAIL = 'teszt.elek@example.com';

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

	// Back in the shop, through /checkout/barion-return
	await page.waitForURL(/localhost:5175\/order\/\w+$/, { timeout: 60_000 });
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Köszönjük a rendelésed!');
	const order = page.getByRole('main');
	await expect(order).toContainText('Kifizetve');
	await expect(order).toContainText('1 × Eszpresszó csésze');
	await expect(order).toContainText('8 390 Ft');
});
