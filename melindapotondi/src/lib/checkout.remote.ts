import * as v from 'valibot';
import { invalid, redirect } from '@sveltejs/kit';
import { form, query } from '$app/server';
import { checkoutSchema } from '#lib/checkout-schema.ts';
import { forgetPayment, rememberPayment } from '#lib/server/barion-payment.ts';
import {
	CheckoutQuery,
	InitiateBarionPaymentMutation,
	PrepareOrderMutation
} from '#lib/server/checkout.graphql.ts';
import { findFoxpostPoint, searchFoxpostPoints } from '#lib/server/foxpost.ts';
import type { AddressPartsFragment } from '#lib/server/gql/graphql.ts';
import { lockOrder, reopenOrder, unlockOrder } from '#lib/server/order-lock.ts';
import { errorMessage, hasSession, shop } from '#lib/server/vendure.ts';

const GENERIC_ERROR = 'Valami hiba történt, a fizetés nem indult el. Kérjük, próbáld újra.';

function addressValues(address: AddressPartsFragment | null | undefined) {
	return {
		street: address?.streetLine1 ?? '',
		street2: address?.streetLine2 ?? '',
		postalCode: address?.postalCode ?? '',
		city: address?.city ?? ''
	};
}

/** Shipping methods, and what the customer has already filled in if they are coming back. */
export const getCheckout = query(async () => {
	if (!hasSession()) return null;
	const { activeOrder, eligibleShippingMethods } = await shop(CheckoutQuery);
	if (!activeOrder) return null;

	const { customer, shippingAddress, billingAddress, customFields } = activeOrder;
	const shipping = addressValues(shippingAddress);
	const billing = {
		name: billingAddress?.fullName ?? '',
		company: billingAddress?.company ?? '',
		...addressValues(billingAddress)
	};
	const sameAsShipping = { name: shippingAddress?.fullName ?? '', company: '', ...shipping };

	return {
		shippingMethods: eligibleShippingMethods,
		saved: {
			lastName: customer?.lastName ?? '',
			firstName: customer?.firstName ?? '',
			email: customer?.emailAddress ?? '',
			phone: customer?.phoneNumber ?? shippingAddress?.phoneNumber ?? '',
			...shipping,
			billingDiffers:
				billing.street !== '' && JSON.stringify(billing) !== JSON.stringify(sameAsShipping),
			billing,
			shippingMethod: activeOrder.shippingLines[0]?.shippingMethod.code,
			foxpostPoint: customFields?.foxpostPlaceId
				? {
						id: customFields.foxpostPlaceId,
						name: customFields.foxpostPointName ?? '',
						address: customFields.foxpostPointAddress ?? ''
					}
				: null
		}
	};
});

export const searchFoxpost = query(
	v.pipe(v.string(), v.trim(), v.minLength(2), v.maxLength(60)),
	searchFoxpostPoints
);

/** Saves the checkout form, locks the order and sends the customer to Barion. */
export const pay = form(checkoutSchema, async (data, issue) => {
	// Still locked if this page was open while the customer was at Barion in another tab.
	// Addresses and shipping can only be set in AddingItems. If they paid there, this redirects.
	const { message } = await reopenOrder();
	if (message) invalid(message);

	const { activeOrder, eligibleShippingMethods } = await shop(CheckoutQuery);
	if (!activeOrder) redirect(303, '/cart');

	const method = eligibleShippingMethods.find(({ code }) => code === data.shippingMethod);
	if (!method) invalid(issue.shippingMethod('Ez a szállítási mód most nem választható.'));

	const isFoxpost = method.code === 'foxpost';
	const point = isFoxpost ? await findFoxpostPoint(data.foxpostPlaceId) : undefined;
	if (isFoxpost && !point) {
		invalid(issue.foxpostPlaceId('Ez a csomagpont már nem elérhető, kérjük, válassz másikat.'));
	}

	const shippingAddress = {
		fullName: `${data.lastName} ${data.firstName}`,
		streetLine1: data.street,
		streetLine2: data.street2,
		postalCode: data.postalCode,
		city: data.city,
		countryCode: 'HU',
		phoneNumber: data.phone
	};
	const billing = data.billingDiffers ? data.billing : undefined;

	const prepared = await shop(PrepareOrderMutation, {
		customer: {
			firstName: data.firstName,
			lastName: data.lastName,
			emailAddress: data.email,
			phoneNumber: data.phone
		},
		shippingAddress,
		billingAddress: billing
			? {
					fullName: billing.name,
					company: billing.company,
					streetLine1: billing.street,
					streetLine2: billing.street2,
					postalCode: billing.postalCode,
					city: billing.city,
					countryCode: 'HU',
					phoneNumber: data.phone
				}
			: shippingAddress,
		shippingMethodId: method.id,
		customFields: {
			foxpostPlaceId: point?.id ?? null,
			foxpostPointName: point?.name ?? null,
			foxpostPointAddress: point?.address ?? null,
			foxpostPointData: point?.data ?? null
		}
	});
	for (const result of Object.values(prepared)) {
		if (typeof result === 'object' && 'errorCode' in result) invalid(errorMessage(result));
	}

	const refused = await lockOrder();
	if (refused) invalid(refused);

	const gatewayUrl = await startPayment(activeOrder.code);
	if (!gatewayUrl) {
		await unlockOrder();
		invalid(GENERIC_ERROR);
	}
	redirect(303, gatewayUrl, { external: true });
});

/** The Barion page to send the customer to, or null when the payment could not be started. */
async function startPayment(orderCode: string) {
	try {
		const { initiateBarionPayment: payment } = await shop(InitiateBarionPaymentMutation);
		if (payment.success && payment.gatewayUrl) {
			if (payment.paymentId) rememberPayment({ orderCode, paymentId: payment.paymentId });
			else forgetPayment();
			return payment.gatewayUrl;
		}
		console.error('Barion payment did not start:', payment.errorMessage);
	} catch (error) {
		console.error('Barion payment did not start:', error);
	}
	return null;
}
