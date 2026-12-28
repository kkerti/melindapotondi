<script lang="ts">
	import { afterNavigate, refreshAll } from '$app/navigation';
	import { page } from '$app/state';
	import { getCart } from '#lib/cart.remote.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	// Vendure asks Barion at most about every 6 seconds; asking sooner repeats the last answer
	const RECHECK_MS = 6500;

	$effect(() => {
		// `data` is replaced by every check, which schedules the next one
		if (!data.pending) return;
		const timer = setTimeout(refreshAll, RECHECK_MS);
		return () => clearTimeout(timer);
	});

	// The header already holds the cart, from before load() unlocked it
	afterNavigate(() => {
		if (data.unlocked) getCart().refresh();
	});
</script>

<svelte:head>
	<title>Fizetés | Melinda Potondi</title>
</svelte:head>

<div class="mx-auto max-w-xl py-16 text-center">
	{#if data.pending}
		<h1 class="text-4xl">A fizetés feldolgozás alatt</h1>
		<p class="mt-4 text-lg" aria-live="polite">
			{data.message ?? 'Várjuk a Barion visszajelzését. Ez általában csak néhány másodperc.'}
		</p>
		<p class="mt-2 text-muted">
			Az oldal magától frissül. Kérjük, ne fizess újra, amíg nincs eredmény.
		</p>
		<a href={page.url.href} data-sveltekit-reload class="mt-8 inline-block underline hover:text-clay-dark">
			Ellenőrzés most
		</a>
	{:else}
		<h1 class="text-4xl">Nem tudtuk lezárni a rendelést</h1>
		<p role="alert" class="mt-4 text-lg">{data.message}</p>
		<a
			href="mailto:hello@melindapotondi.eu?subject={encodeURIComponent(`Rendelés ${data.orderCode}`)}"
			class="button mt-8"
		>
			Írj nekünk
		</a>
	{/if}
	<p class="mt-8 text-muted">Rendelésszám: {data.orderCode}</p>
</div>
