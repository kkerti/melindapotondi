import * as v from 'valibot';

// Shared by the form (instant feedback) and the server (the check that counts)

const required = (message: string) => v.pipe(v.string(message), v.trim(), v.nonEmpty(message));

const address = {
	street: required('Add meg az utcát és a házszámot.'),
	street2: v.optional(v.pipe(v.string(), v.trim()), ''),
	postalCode: v.pipe(
		required('Add meg az irányítószámot.'),
		v.regex(/^\d{4}$/, 'Az irányítószám 4 számjegyből áll.')
	),
	city: required('Add meg a települést.')
};

export const checkoutSchema = v.pipe(
	v.object({
		lastName: required('Add meg a vezetékneved.'),
		firstName: required('Add meg a keresztneved.'),
		email: v.pipe(
			required('Add meg az e-mail-címed.'),
			v.email('Ez az e-mail-cím nem tűnik érvényesnek.')
		),
		phone: v.pipe(
			required('Add meg a telefonszámod.'),
			v.regex(/^\+?[\d\s()/-]{8,20}$/, 'Ez a telefonszám nem tűnik érvényesnek.')
		),
		...address,
		billingDiffers: v.optional(v.boolean(), false),
		// These inputs only exist while billingDiffers is checked
		billing: v.optional(
			v.object({
				name: required('Add meg a számlázási nevet.'),
				company: v.optional(v.pipe(v.string(), v.trim()), ''),
				...address
			})
		),
		// No chosen radio button means no value at all
		shippingMethod: v.pipe(v.optional(v.string(), ''), v.nonEmpty('Válassz szállítási módot.')),
		foxpostPlaceId: v.optional(v.string(), '')
	}),
	v.forward(
		v.partialCheck(
			[['shippingMethod'], ['foxpostPlaceId']],
			(input) => input.shippingMethod !== 'foxpost' || input.foxpostPlaceId !== '',
			'Válassz egy Foxpost csomagpontot.'
		),
		['foxpostPlaceId']
	),
	v.forward(
		v.partialCheck(
			[['billingDiffers'], ['billing']],
			(input) => !input.billingDiffers || input.billing !== undefined,
			'Add meg a számlázási címet.'
		),
		['billingDiffers']
	)
);
