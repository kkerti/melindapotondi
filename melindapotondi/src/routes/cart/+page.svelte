<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { getCart } from '#lib/cart.remote.ts';
	import CartLine from '#lib/components/CartLine.svelte';
	import { formatPrice } from '#lib/format.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const cart = $derived(await getCart());

	// The header already holds the cart, from before load() unlocked it
	afterNavigate(() => {
		if (data.unlocked) getCart().refresh();
	});
</script>

<svelte:head>
	<title>Kosár | Melinda Potondi</title>
</svelte:head>

<div class="mx-auto max-w-3xl">
	<h1 class="text-4xl sm:text-5xl">Kosár</h1>

	{#if data.message}
		<p role="alert" class="mt-6 rounded-2xl border-2 border-clay bg-paper p-4">
			{data.message}
		</p>
	{/if}

	{#if cart}
		<div class="mt-6 divide-y-2 divide-sand border-y-2 border-sand">
			{#each cart.lines as line (line.id)}
				<CartLine {line} place="page" />
			{/each}
		</div>
		<p class="mt-6 flex justify-between text-2xl font-bold">
			<span>Összesen</span>
			<span>{formatPrice(cart.subtotal)}</span>
		</p>
		<p class="mt-1 text-muted">A szállítási költséget a pénztárnál számoljuk hozzá.</p>
		<div class="mt-8 flex flex-col-reverse items-center gap-6 sm:flex-row sm:justify-between">
			<a href="/" class="underline hover:text-clay-dark">Vásárlás folytatása</a>
			<a href="/checkout" data-sveltekit-preload-data="false" class="button w-full sm:w-auto">
				Tovább a pénztárhoz
			</a>
		</div>
	{:else}
		<p class="mt-6 text-lg text-muted">Még üres a kosarad.</p>
		<a href="/" class="button mt-8">Nézz körül a kerámiák között</a>
	{/if}
</div>
