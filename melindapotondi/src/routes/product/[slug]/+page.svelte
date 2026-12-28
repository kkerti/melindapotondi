<script lang="ts">
	import { getProduct } from '#lib/catalogue.remote.ts';
	import AddToCart from '#lib/components/AddToCart.svelte';
	import Gallery from '#lib/components/Gallery.svelte';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();

	const product = $derived(await getProduct(params.slug));
</script>

<svelte:head>
	<title>{product.name} | Melinda Potondi</title>
</svelte:head>

{#if product.category}
	<nav aria-label="Morzsamenü" class="mb-6 text-muted">
		<a href="/" class="underline hover:text-clay-dark">Főoldal</a> /
		<a href="/category/{product.category.slug}" class="underline hover:text-clay-dark">
			{product.category.name}
		</a>
		/ {product.name}
	</nav>
{/if}

{#key product.id}
	<div class="grid gap-8 md:grid-cols-2 md:gap-12">
		<!-- min-w-0: let the swiper shrink inside the grid column -->
		<div class="min-w-0">
			<Gallery images={product.images} name={product.name} />
		</div>

		<div class="space-y-6">
			<h1 class="text-4xl sm:text-5xl">{product.name}</h1>
			{#if product.variants.length}
				<AddToCart productId={product.id} variants={product.variants} />
			{/if}
			<!-- Rich text written by the shop owner in the Vendure dashboard -->
			<div class="space-y-4 text-lg">{@html product.description}</div>
		</div>
	</div>
{/key}
