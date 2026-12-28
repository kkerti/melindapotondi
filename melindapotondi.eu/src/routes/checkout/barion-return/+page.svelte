<script lang="ts">
	import { refreshAll } from '$app/navigation';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const RECHECK_MS = 2000;
	const MAX_CHECKS = 30;

	let checks = 0;
	let gaveUp = $state(false);

	const mailto = $derived(
		'mailto:hello@melindapotondi.eu' +
			(data.orderCode ? `?subject=${encodeURIComponent(`Rendelés: ${data.orderCode}`)}` : '')
	);

	$effect(() => {
		// `data` is replaced by every check, which schedules the next one. Once the payment is
		// settled, load() redirects to the order page.
		if (!data.waiting) return;
		if (checks >= MAX_CHECKS) {
			gaveUp = true;
			return;
		}
		const timer = setTimeout(() => {
			checks += 1;
			refreshAll();
		}, RECHECK_MS);
		return () => clearTimeout(timer);
	});
</script>

<svelte:head>
	<title>Fizetés | Melinda Potondi</title>
</svelte:head>

<div class="mx-auto max-w-xl py-16 text-center" aria-live="polite">
	{#if !data.waiting}
		<h1 class="text-4xl">Sikertelen fizetés</h1>
		<p class="mt-4 text-lg">{data.message}</p>
		<p class="mt-4 text-lg">
			Ha kérdésed van a rendelésedről, írj nekünk:
			<a href={mailto} class="underline hover:text-clay-dark">hello@melindapotondi.eu</a>
		</p>
		<a href="/" class="button mt-8">Vissza a főoldalra</a>
	{:else if gaveUp}
		<h1 class="text-4xl">A fizetés feldolgozás alatt</h1>
		<p class="mt-4 text-lg">
			A fizetésed feldolgozása folyamatban van. Hamarosan visszaigazoló e-mailt küldünk.
		</p>
		<a href="/" class="button mt-8">Vásárlás folytatása</a>
	{:else}
		<h1 class="text-4xl">Fizetés ellenőrzése</h1>
		<p class="mt-4 text-lg">Kérjük, várj, amíg ellenőrizzük a fizetésed…</p>
	{/if}
	{#if data.orderCode}
		<p class="mt-8 text-muted">Rendelésszám: {data.orderCode}</p>
	{/if}
</div>
