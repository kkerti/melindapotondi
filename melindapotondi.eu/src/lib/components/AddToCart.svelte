<script lang="ts">
	import { addToCart } from '#lib/cart.remote.ts';
	import { getCartDrawer } from '#lib/cart-drawer.ts';
	import { formatPrice } from '#lib/format.ts';
	import CartMessage from './CartMessage.svelte';

	type Variant = {
		id: string;
		name: string;
		priceWithTax: number;
		stockLevel: string;
		options: { name: string }[];
	};
	let { productId, variants }: { productId: string; variants: Variant[] } = $props();

	const drawer = getCartDrawer();
	const form = $derived(addToCart.for(productId));
	let failed = $state(false);
	const { variantId, quantity } = $derived(form.fields);

	const firstChoice = $derived(variants.find((v) => v.stockLevel !== 'OUT_OF_STOCK') ?? variants[0]);
	const selected = $derived(variants.find((v) => v.id === variantId.value()) ?? firstChoice);
	const soldOut = $derived(selected.stockLevel === 'OUT_OF_STOCK');

	// DefaultStockDisplayStrategy in Vendure returns these three values
	const stockText = $derived(
		{ OUT_OF_STOCK: 'Elfogyott', LOW_STOCK: 'Már csak néhány darab van belőle' }[
			selected.stockLevel
		] ?? 'Készleten'
	);

	function label(variant: Variant) {
		return variant.options.map((option) => option.name).join(', ') || variant.name;
	}
</script>

<!-- enhance: keep the chosen variant and quantity after submitting instead of resetting the form -->
<form
	{...form.enhance(async (instance) => {
		failed = false;
		try {
			if ((await instance.submit()) && instance.result?.status === 'ok') drawer.open();
		} catch {
			failed = true;
		}
	})}
	class="space-y-6"
>
	<p class="text-2xl">{formatPrice(selected.priceWithTax)}</p>

	{#if variants.length > 1}
		<fieldset>
			<legend class="mb-2 font-bold">Változat</legend>
			<div class="flex flex-wrap gap-3">
				{#each variants as variant (variant.id)}
					<label
						class={[
							'cursor-pointer rounded-full border-2 border-sand bg-paper px-5 py-2 hover:border-clay has-checked:border-clay has-checked:bg-clay has-checked:text-paper has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-clay',
							variant.stockLevel === 'OUT_OF_STOCK' && 'line-through opacity-60'
						]}
					>
						<input
							{...variantId.as('radio', variant.id, variant.id === selected.id)}
							class="sr-only"
						/>
						{label(variant)}
					</label>
				{/each}
			</div>
		</fieldset>
	{:else}
		<input {...variantId.as('hidden', selected.id)} />
	{/if}

	<p class={soldOut ? 'text-muted' : 'text-leaf'}>{stockText}</p>

	<div class="flex items-end gap-4">
		<label class="block">
			<span class="mb-2 block font-bold">Darab</span>
			<input
				{...quantity.as('number', 1)}
				min="1"
				inputmode="numeric"
				class="w-24 rounded-full border-2 border-sand bg-paper px-5 py-3 text-center"
			/>
		</label>
		<button class="button grow" disabled={soldOut || !!form.pending}>Kosárba</button>
	</div>

	<div aria-live="polite">
		{#each form.fields.allIssues() as issue (issue.message)}
			<p class="text-clay-dark">{issue.message}</p>
		{/each}
		<CartMessage result={form.result} {failed} />
	</div>
</form>
