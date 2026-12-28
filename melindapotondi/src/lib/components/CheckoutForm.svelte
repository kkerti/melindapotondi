<script lang="ts">
	import { tick } from 'svelte';
	import { checkoutSchema } from '#lib/checkout-schema.ts';
	import { pay, type getCheckout } from '#lib/checkout.remote.ts';
	import type { getCart } from '#lib/cart.remote.ts';
	import { formatPrice } from '#lib/format.ts';
	import FoxpostPicker from './FoxpostPicker.svelte';
	import TextField from './TextField.svelte';

	type Props = {
		cart: NonNullable<Awaited<ReturnType<typeof getCart>>>;
		checkout: NonNullable<Awaited<ReturnType<typeof getCheckout>>>;
	};
	let { cart, checkout }: Props = $props();

	const { fields } = pay;
	const saved = $derived(checkout.saved);

	let point = $derived(saved.foxpostPoint);
	let failed = $state(false);

	const billingDiffers = $derived(fields.billingDiffers.value() ?? saved.billingDiffers);
	const methodCode = $derived(fields.shippingMethod.value() ?? saved.shippingMethod);
	const method = $derived(checkout.shippingMethods.find(({ code }) => code === methodCode));
	// The pay button can be far below the field to fix. SvelteKit does not run the enhance
	// callback when preflight fails, hence the separate check.
	async function focusFirstIssue(form: HTMLFormElement) {
		await pay.validate({ all: true, preflightOnly: true });
		await tick();
		const field = form.querySelector<HTMLElement>('[aria-invalid="true"]');
		field?.focus();
		// The chosen Foxpost point is a hidden input, which cannot be focused
		field?.parentElement?.scrollIntoView({ block: 'center' });
	}

	const formIssues = $derived(fields.allIssues()?.filter((issue) => issue.path.length === 0));
</script>

{#snippet issues(list: { message: string }[] | undefined)}
	{#each list as issue (issue.message)}
		<p class="mt-2 text-clay-dark">{issue.message}</p>
	{/each}
{/snippet}

<form
	{...pay.preflight(checkoutSchema).enhance(async (form) => {
		failed = false;
		try {
			await form.submit();
		} catch {
			failed = true;
		}
	})}
	onsubmit={(event) => focusFirstIssue(event.currentTarget)}
	onchange={() => pay.validate({ preflightOnly: true })}
	novalidate
	class="grid gap-12 lg:grid-cols-[1fr_22rem]"
>
	<div class="min-w-0 space-y-12">
		<section>
			<h2 class="text-2xl">Elérhetőség</h2>
			<div class="mt-4 grid gap-4 sm:grid-cols-2">
				<TextField
					field={fields.lastName}
					value={saved.lastName}
					label="Vezetéknév"
					autocomplete="family-name"
				/>
				<TextField
					field={fields.firstName}
					value={saved.firstName}
					label="Keresztnév"
					autocomplete="given-name"
				/>
				<TextField
					field={fields.email}
					value={saved.email}
					type="email"
					label="E-mail"
					autocomplete="email"
				/>
				<TextField
					field={fields.phone}
					value={saved.phone}
					type="tel"
					label="Telefonszám"
					placeholder="+36 30 123 4567"
					autocomplete="tel"
				/>
			</div>
		</section>

		<section>
			<h2 class="text-2xl">Szállítási cím</h2>
			<p class="mt-1 text-muted">Magyarországra szállítunk.</p>
			<div class="mt-4 grid gap-4 sm:grid-cols-3">
				<TextField
					field={fields.postalCode}
					value={saved.postalCode}
					label="Irányítószám"
					inputmode="numeric"
					maxlength={4}
					autocomplete="shipping postal-code"
				/>
				<TextField
					field={fields.city}
					value={saved.city}
					label="Település"
					autocomplete="shipping address-level2"
					class="sm:col-span-2"
				/>
				<TextField
					field={fields.street}
					value={saved.street}
					label="Utca, házszám"
					autocomplete="shipping address-line1"
					class="sm:col-span-3"
				/>
				<TextField
					field={fields.street2}
					value={saved.street2}
					label="Emelet, ajtó, egyéb (nem kötelező)"
					autocomplete="shipping address-line2"
					class="sm:col-span-3"
				/>
			</div>

			<label class="mt-6 flex items-center gap-3">
				<input
					{...fields.billingDiffers.as('checkbox', saved.billingDiffers)}
					class="size-5 accent-clay"
				/>
				A számlázási cím eltér a szállítási címtől
			</label>
			{@render issues(fields.billingDiffers.issues())}
		</section>

		{#if billingDiffers}
			<section>
				<h2 class="text-2xl">Számlázási cím</h2>
				<div class="mt-4 grid gap-4 sm:grid-cols-3">
					<TextField
						field={fields.billing.name}
						value={saved.billing.name}
						label="Név"
						autocomplete="billing name"
						class="sm:col-span-3"
					/>
					<TextField
						field={fields.billing.company}
						value={saved.billing.company}
						label="Cégnév (nem kötelező)"
						autocomplete="billing organization"
						class="sm:col-span-3"
					/>
					<TextField
						field={fields.billing.postalCode}
						value={saved.billing.postalCode}
						label="Irányítószám"
						inputmode="numeric"
						maxlength={4}
						autocomplete="billing postal-code"
					/>
					<TextField
						field={fields.billing.city}
						value={saved.billing.city}
						label="Település"
						autocomplete="billing address-level2"
						class="sm:col-span-2"
					/>
					<TextField
						field={fields.billing.street}
						value={saved.billing.street}
						label="Utca, házszám"
						autocomplete="billing address-line1"
						class="sm:col-span-3"
					/>
					<TextField
						field={fields.billing.street2}
						value={saved.billing.street2}
						label="Emelet, ajtó, egyéb (nem kötelező)"
						autocomplete="billing address-line2"
						class="sm:col-span-3"
					/>
				</div>
			</section>
		{/if}

		<fieldset>
			<legend class="font-display text-2xl">Szállítási mód</legend>
			<div class="mt-4 space-y-3">
				{#each checkout.shippingMethods as option (option.id)}
					<label
						class="flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-sand bg-paper p-4 hover:border-clay has-checked:border-clay"
					>
						<input
							{...fields.shippingMethod.as('radio', option.code, option.code === methodCode)}
							class="size-5 accent-clay"
						/>
						<span class="grow font-bold">{option.name}</span>
						<span>{formatPrice(option.priceWithTax)}</span>
					</label>
				{/each}
			</div>
			{@render issues(fields.shippingMethod.issues())}

			{#if methodCode === 'foxpost'}
				<div class="mt-6">
					<input {...fields.foxpostPlaceId.as('hidden', point?.id ?? '')} />
					<FoxpostPicker
						bind:selected={point}
						postalCode={fields.postalCode.value() ?? saved.postalCode}
					/>
					{#if !point}{@render issues(fields.foxpostPlaceId.issues())}{/if}
				</div>
			{/if}
		</fieldset>
	</div>

	<aside class="h-fit rounded-3xl bg-sand p-6 lg:sticky lg:top-24">
		<h2 class="text-2xl">Összesítés</h2>
		<ul class="mt-4 space-y-2">
			{#each cart.lines as line (line.id)}
				<li class="flex justify-between gap-4">
					<span>{line.quantity} × {line.name}</span>
					<span class="shrink-0">{formatPrice(line.price)}</span>
				</li>
			{/each}
		</ul>
		<a href="/cart" data-sveltekit-preload-data="false" class="mt-2 inline-block text-sm underline hover:text-clay-dark">
			Kosár módosítása
		</a>
		<dl class="mt-4 space-y-2 border-t-2 border-cream pt-4">
			<div class="flex justify-between">
				<dt>Szállítás</dt>
				<dd>{method ? formatPrice(method.priceWithTax) : 'válassz módot'}</dd>
			</div>
			<div class="flex justify-between text-xl font-bold">
				<dt>Összesen</dt>
				<dd>{formatPrice(cart.subtotal + (method?.priceWithTax ?? 0))}</dd>
			</div>
		</dl>

		<button class="button mt-6 w-full" disabled={!!pay.pending}>
			{pay.pending ? 'Egy pillanat…' : 'Fizetés Barionnal'}
		</button>
		<!-- New tab: the form is only saved when it is submitted -->
		<p class="mt-3 text-sm">
			A fizetéssel elfogadod az
			<a href="/aszf" target="_blank" class="underline hover:text-clay-dark">Általános Szerződési Feltételeket</a>,
			és tudomásul veszed az
			<a href="/adatkezeles" target="_blank" class="underline hover:text-clay-dark">Adatkezelési tájékoztatót</a>.
		</p>
		<div aria-live="polite">
			{#if failed}
				<p class="mt-2 text-clay-dark">Valami hiba történt. Kérjük, próbáld újra.</p>
			{:else if formIssues?.length}
				{@render issues(formIssues)}
			{:else if fields.allIssues()?.length}
				<p class="mt-2 text-clay-dark">Kérjük, nézd át a megjelölt mezőket.</p>
			{/if}
		</div>
	</aside>
</form>
