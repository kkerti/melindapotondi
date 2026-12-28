<script lang="ts">
	import { getCategories } from '#lib/catalogue.remote.ts';
	import Photo from '#lib/components/Photo.svelte';
	import ProductCard from '#lib/components/ProductCard.svelte';

	const categories = $derived(await getCategories());
</script>

<svelte:head>
	<title>Melinda Potondi | Kézzel készült kerámiák</title>
	<meta
		name="description"
		content="Egyedi, kézzel készült kerámiák Potondi Melinda műhelyéből: bögrék, tányérok, tálak és vázák."
	/>
</svelte:head>

<section class="max-w-2xl">
	<h1 class="text-4xl sm:text-6xl">Kézzel készült kerámiák</h1>
	<p class="mt-4 text-lg text-muted">
		Szia, Potondi Melinda vagyok! Minden darabot magam formázok, festek és égetek, ezért nincs két
		egyforma. Nézz körül, hátha megtalálod a sajátodat.
	</p>
</section>

<nav aria-label="Kategóriák" class="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
	{#each categories as category (category.id)}
		<a href="/category/{category.slug}" class="group">
			<div class="aspect-square overflow-hidden rounded-3xl bg-sand">
				{#if category.image}
					<Photo
						preview={category.image}
						alt=""
						width={400}
						height={400}
						class="size-full object-cover transition-transform duration-300 group-hover:scale-103"
					/>
				{/if}
			</div>
			<span class="mt-3 block text-center font-display text-xl group-hover:text-clay-dark">
				{category.name}
			</span>
		</a>
	{/each}
</nav>

{#each categories as category (category.id)}
	<section class="pt-16">
		<div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
			<h2 class="text-3xl sm:text-4xl">{category.name}</h2>
			<a
				href="/category/{category.slug}"
				aria-label="Összes megtekintése: {category.name}"
				class="underline hover:text-clay-dark"
			>
				Összes megtekintése
			</a>
		</div>
		<div class="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3">
			{#each category.products as product (product.id)}
				<ProductCard {product} />
			{/each}
		</div>
	</section>
{/each}
