<script lang="ts">
	import { updateCartLine } from '#lib/cart.remote.ts';
	import { formatPrice } from '#lib/format.ts';
	import CartMessage from './CartMessage.svelte';
	import Photo from './Photo.svelte';

	type Props = {
		line: {
			id: string;
			name: string;
			slug: string;
			image?: string;
			quantity: number;
			unitPrice: number;
			price: number;
		};
		/** Tells apart the forms of a line shown in both the drawer and the cart page */
		place: 'drawer' | 'page';
	};
	let { line, place }: Props = $props();

	const form = $derived(updateCartLine.for(`${place}-${line.id}`));
	const { lineId, quantity } = $derived(form.fields);
	let failed = $state(false);
</script>

{#snippet step(to: number, label: string, sign: string)}
	<button
		{...quantity.as('submit', to)}
		class="size-10 rounded-full text-xl hover:bg-sand"
		aria-label="{line.name}: {label}"
		disabled={!!form.pending}
	>
		{sign}
	</button>
{/snippet}

<form
	{...form.enhance(async ({ submit }) => {
		failed = false;
		try {
			await submit();
		} catch {
			failed = true;
		}
	})}
	class="flex gap-4 py-5"
>
	<input {...lineId.as('hidden', line.id)} />

	<a href="/product/{line.slug}" class="block w-20 shrink-0 sm:w-24" tabindex="-1" aria-hidden="true">
		<div class="aspect-square overflow-hidden rounded-2xl bg-sand">
			{#if line.image}
				<Photo preview={line.image} alt="" width={96} height={96} class="size-full object-cover" />
			{/if}
		</div>
	</a>

	<div class="min-w-0 grow">
		<div class="flex justify-between gap-4">
			<a href="/product/{line.slug}" class="font-bold hover:text-clay-dark">{line.name}</a>
			<p class="shrink-0 font-bold">{formatPrice(line.price)}</p>
		</div>
		{#if line.quantity > 1}
			<p class="text-sm text-muted">{formatPrice(line.unitPrice)} / db</p>
		{/if}

		<div class="mt-2 flex items-center justify-between">
			<div class="flex items-center rounded-full border-2 border-sand bg-paper">
				{@render step(line.quantity - 1, 'eggyel kevesebb', '−')}
				<span class="min-w-8 text-center" aria-live="polite">{line.quantity}</span>
				{@render step(line.quantity + 1, 'eggyel több', '+')}
			</div>
			<button
				{...quantity.as('submit', 0)}
				class="p-2 text-sm text-muted underline hover:text-clay-dark"
				aria-label="{line.name} eltávolítása"
				disabled={!!form.pending}
			>
				Eltávolítás
			</button>
		</div>
		<div aria-live="polite"><CartMessage result={form.result} {failed} /></div>
	</div>
</form>
