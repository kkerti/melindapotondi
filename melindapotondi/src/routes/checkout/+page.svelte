<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { getCart } from '#lib/cart.remote.ts';
	import { getCheckout } from '#lib/checkout.remote.ts';
	import CheckoutForm from '#lib/components/CheckoutForm.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const cart = $derived(await getCart());
	const checkout = $derived(await getCheckout());

	// The header already holds the cart, from before load() unlocked it
	afterNavigate(() => {
		if (data.unlocked) getCart().refresh();
	});
</script>

<!-- Back from Barion with the back button: browsers restore the page as it was left, mid-submit -->
<svelte:window onpageshow={(event) => event.persisted && location.reload()} />

<svelte:head>
	<title>Pénztár | Melinda Potondi</title>
</svelte:head>

<h1 class="text-4xl sm:text-5xl">Pénztár</h1>

{#if data.message || data.paymentFailed}
	<p role="alert" class="mt-6 rounded-2xl border-2 border-clay bg-paper p-4">
		{data.message ?? 'A fizetés nem sikerült, próbáld újra. Az adataidat megőriztük.'}
	</p>
{/if}

<div class="mt-8">
	{#if cart && checkout}
		<CheckoutForm {cart} {checkout} />
	{:else}
		<p class="text-lg text-muted">Még üres a kosarad.</p>
		<a href="/" class="button mt-8">Nézz körül a kerámiák között</a>
	{/if}
</div>
