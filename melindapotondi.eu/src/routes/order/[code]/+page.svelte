<script lang="ts">
	import { onMount } from 'svelte';
	import { getCart } from '#lib/cart.remote.ts';
	import Photo from '#lib/components/Photo.svelte';
	import { formatPrice } from '#lib/format.ts';
	import { getPlacedOrder } from '#lib/order.remote.ts';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();

	const order = $derived(await getPlacedOrder(params.code));
	const paid = $derived(order.payments?.some((payment) => payment.state === 'Settled'));
	const method = $derived(order.shippingLines[0]?.shippingMethod);

	// The header may still show this order as the cart
	onMount(() => void getCart().refresh());
</script>

<svelte:head>
	<title>Rendelés {order.code} | Melinda Potondi</title>
	<meta name="robots" content="noindex" />
</svelte:head>

{#snippet address(title: string, value: typeof order.shippingAddress)}
	{#if value}
		<div>
			<h2 class="text-xl">{title}</h2>
			<address class="mt-2 not-italic">
				{value.fullName}<br />
				{#if value.company}{value.company}<br />{/if}
				{value.postalCode} {value.city}<br />
				{value.streetLine1}
				{#if value.streetLine2}<br />{value.streetLine2}{/if}
			</address>
		</div>
	{/if}
{/snippet}

<div class="mx-auto max-w-3xl">
	{#if order.state === 'Cancelled'}
		<h1 class="text-4xl sm:text-5xl">Ezt a rendelést töröltük</h1>
	{:else}
		<h1 class="text-4xl sm:text-5xl">Köszönjük a rendelésed!</h1>
		<p class="mt-4 text-lg text-muted">
			A visszaigazolást elküldjük erre a címre: {order.customer?.emailAddress}
		</p>
	{/if}

	<dl class="mt-8 flex flex-wrap gap-x-12 gap-y-4 rounded-3xl bg-sand p-6">
		<div>
			<dt class="text-muted">Rendelésszám</dt>
			<dd class="font-bold">{order.code}</dd>
		</div>
		<div>
			<dt class="text-muted">Fizetés</dt>
			<dd class="font-bold">{paid ? 'Kifizetve' : 'Fizetésre vár'}</dd>
		</div>
	</dl>

	<ul class="mt-8 divide-y-2 divide-sand">
		{#each order.lines as line (line.id)}
			<li class="flex items-center gap-4 py-4">
				<div class="size-16 shrink-0 overflow-hidden rounded-2xl bg-sand">
					{#if line.featuredAsset}
						<Photo
							preview={line.featuredAsset.preview}
							alt=""
							width={96}
							height={96}
							class="size-full object-cover"
						/>
					{/if}
				</div>
				<span class="grow">{line.quantity} × {line.productVariant.name}</span>
				<span class="shrink-0">{formatPrice(line.linePriceWithTax)}</span>
			</li>
		{/each}
	</ul>
	<dl class="space-y-2 border-t-2 border-sand pt-4">
		<div class="flex justify-between">
			<dt>Termékek</dt>
			<dd>{formatPrice(order.subTotalWithTax)}</dd>
		</div>
		<div class="flex justify-between">
			<dt>Szállítás</dt>
			<dd>{formatPrice(order.shippingWithTax)}</dd>
		</div>
		<div class="flex justify-between text-2xl font-bold">
			<dt>Összesen</dt>
			<dd>{formatPrice(order.totalWithTax)}</dd>
		</div>
	</dl>

	<div class="mt-12 grid gap-8 sm:grid-cols-3">
		<div>
			<h2 class="text-xl">Szállítási mód</h2>
			<p class="mt-2">{method?.name}</p>
			{#if order.customFields?.foxpostPointName}
				<p class="mt-2">
					{order.customFields.foxpostPointName}<br />
					{order.customFields.foxpostPointAddress}
				</p>
			{/if}
		</div>
		{@render address('Szállítási cím', order.shippingAddress)}
		{@render address('Számlázási cím', order.billingAddress)}
	</div>

	<a href="/" class="button mt-12">Vissza a boltba</a>
</div>
