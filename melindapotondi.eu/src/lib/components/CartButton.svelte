<script lang="ts">
	import { getCart } from '#lib/cart.remote.ts';
	import { getCartDrawer } from '#lib/cart-drawer.ts';

	const drawer = getCartDrawer();
</script>

<!-- A link, so it still leads to the cart without JavaScript.
     No preload: loading /cart unlocks an order that is being paid -->
{#snippet link(count: number)}
	<a
		href="/cart"
		data-sveltekit-preload-data="false"
		onclick={(event) => {
			event.preventDefault();
			drawer.open();
		}}
		class="flex items-center gap-2 rounded-full border-2 border-sand bg-paper px-4 py-2 hover:border-clay"
	>
		Kosár
		{#if count}
			<span class="min-w-6 rounded-full bg-clay px-2 text-center text-sm leading-6 text-paper">
				{count}<span class="sr-only"> termék</span>
			</span>
		{/if}
	</a>
{/snippet}

<!-- The header must not take the page down when the cart cannot be read -->
<svelte:boundary>
	{@render link((await getCart())?.totalQuantity ?? 0)}
	{#snippet failed()}
		{@render link(0)}
	{/snippet}
</svelte:boundary>
