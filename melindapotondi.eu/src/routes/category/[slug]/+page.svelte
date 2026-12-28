<script lang="ts">
	import { getCategory } from '#lib/catalogue.remote.ts';
	import ProductCard from '#lib/components/ProductCard.svelte';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();

	const category = $derived(await getCategory(params.slug));
</script>

<svelte:head>
	<title>{category.name} | Melinda Potondi</title>
</svelte:head>

<nav aria-label="Morzsamenü" class="text-muted">
	<a href="/" class="underline hover:text-clay-dark">Főoldal</a> / {category.name}
</nav>

<h1 class="mt-4 text-4xl sm:text-5xl">{category.name}</h1>
<!-- Rich text written by the shop owner in the Vendure dashboard -->
<div class="mt-4 max-w-2xl space-y-4 text-lg text-muted">{@html category.description}</div>

{#if category.products.length}
	<div class="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3">
		{#each category.products as product (product.id)}
			<ProductCard {product} />
		{/each}
	</div>
{:else}
	<p class="mt-8 text-lg">Ebben a kategóriában most nincs termék.</p>
{/if}
