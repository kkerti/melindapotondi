<script lang="ts">
	import { formatPrice } from '#lib/format.ts';
	import Photo from './Photo.svelte';

	type Props = {
		product: { name: string; slug: string; image?: string; price: number; priceVaries: boolean };
	};
	let { product }: Props = $props();
</script>

<a href="/product/{product.slug}" class="group block">
	<div class="aspect-4/5 overflow-hidden rounded-3xl bg-sand">
		{#if product.image}
			<Photo
				preview={product.image}
				alt=""
				width={480}
				height={600}
				loading="lazy"
				class="size-full object-cover transition-transform duration-300 group-hover:scale-103"
			/>
		{/if}
	</div>
	<h3 class="mt-3 text-lg group-hover:text-clay-dark sm:text-xl">{product.name}</h3>
	<p class="text-muted">{formatPrice(product.price)}{product.priceVaries ? '-tól' : ''}</p>
</a>
