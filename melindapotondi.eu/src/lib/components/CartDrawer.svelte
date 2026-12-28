<script lang="ts">
	import { onNavigate } from '$app/navigation';
	import { getCart } from '#lib/cart.remote.ts';
	import { formatPrice } from '#lib/format.ts';
	import CartLine from './CartLine.svelte';
	import CartMessage from './CartMessage.svelte';

	let dialog: HTMLDialogElement;

	export function open() {
		if (!dialog.open) dialog.showModal();
	}

	onNavigate(() => dialog.close());
</script>

<!-- The dialog itself is only clicked on its backdrop: its content covers the rest -->
<dialog
	bind:this={dialog}
	aria-labelledby="cart-drawer-title"
	onclick={(event) => event.target === dialog && dialog.close()}
	class="ml-auto h-dvh max-h-none w-full max-w-md bg-cream text-ink backdrop:bg-ink/40 motion-safe:transition-transform motion-safe:duration-300 motion-safe:starting:open:translate-x-full"
>
	<div class="flex h-full flex-col">
		<div class="flex items-center justify-between px-5 py-4">
			<h2 id="cart-drawer-title" class="text-2xl">Kosár</h2>
			<button
				type="button"
				class="grid size-10 place-items-center rounded-full text-2xl hover:bg-sand"
				aria-label="Bezárás"
				onclick={() => dialog.close()}
			>
				×
			</button>
		</div>

		<svelte:boundary>
			{const cart = $derived(await getCart())}
			{#if cart}
				<div class="grow divide-y-2 divide-sand overflow-y-auto px-5">
					{#each cart.lines as line (line.id)}
						<CartLine {line} place="drawer" />
					{/each}
				</div>
				<div class="space-y-4 border-t-2 border-sand px-5 py-5">
					{#if cart.locked}
						<CartMessage result={{ status: 'locked' }} />
					{/if}
					<p class="flex justify-between text-lg font-bold">
						<span>Részösszeg</span>
						<span>{formatPrice(cart.subtotal)}</span>
					</p>
					<!-- No preload: loading /cart unlocks an order that is being paid -->
					<a href="/cart" data-sveltekit-preload-data="false" class="button w-full">
						Tovább a kosárhoz
					</a>
				</div>
			{:else}
				<p class="px-5 py-8 text-muted">Még üres a kosarad.</p>
			{/if}
			{#snippet failed(_error, reset)}
				<div class="px-5 py-8">
					<CartMessage failed />
					<button type="button" class="button mt-4" onclick={reset}>Újra</button>
				</div>
			{/snippet}
		</svelte:boundary>
	</div>
</dialog>
