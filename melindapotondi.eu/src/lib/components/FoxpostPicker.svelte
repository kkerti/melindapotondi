<script lang="ts">
	import { searchFoxpost } from '#lib/checkout.remote.ts';

	type Point = { id: string; name: string; address: string };
	type Props = {
		selected: Point | null;
		/** Where to start looking: the postal code of the shipping address */
		postalCode: string;
	};
	let { selected = $bindable(), postalCode }: Props = $props();

	const id = $props.id();

	// Follows the shipping address until the customer types something else
	let search = $derived(postalCode);
	let timer: ReturnType<typeof setTimeout>;

	function oninput(event: Event & { currentTarget: HTMLInputElement }) {
		const { value } = event.currentTarget;
		clearTimeout(timer);
		timer = setTimeout(() => (search = value), 300);
	}
</script>

{#if selected}
	<div class="flex items-start justify-between gap-4 rounded-2xl bg-sand p-4">
		<div>
			<p class="font-bold">{selected.name}</p>
			<p>{selected.address}</p>
		</div>
		<button
			type="button"
			class="shrink-0 underline hover:text-clay-dark"
			onclick={() => (selected = null)}
		>
			Másikat választok
		</button>
	</div>
{:else}
	<label for={id} class="mb-1 block font-bold">Csomagpont keresése</label>
	<!-- No name: not part of the checkout form. Enter must not submit the order. -->
	<input
		{id}
		type="search"
		value={search}
		{oninput}
		onkeydown={(event) => event.key === 'Enter' && event.preventDefault()}
		placeholder="Irányítószám vagy település"
		autocomplete="off"
		class="w-full rounded-2xl border-2 border-sand bg-paper px-4 py-3"
	/>
	{#if search.trim().length >= 2}
		<svelte:boundary>
			{const points = $derived(await searchFoxpost(search.trim().slice(0, 60)))}
			<ul class="mt-3 max-h-80 divide-y-2 divide-sand overflow-y-auto rounded-2xl border-2 border-sand">
				{#each points as point (point.id)}
					<li>
						<button
							type="button"
							class="w-full bg-paper px-4 py-3 text-left hover:bg-sand"
							onclick={() => (selected = point)}
						>
							<span class="block font-bold">{point.name}</span>
							<span class="text-muted">{point.address}</span>
						</button>
					</li>
				{:else}
					<li class="px-4 py-3 text-muted">Nincs találat.</li>
				{/each}
			</ul>
			{#snippet pending()}
				<p class="mt-3 text-muted">Csomagpontok betöltése…</p>
			{/snippet}
			{#snippet failed(_error, reset)}
				<p class="mt-3 text-clay-dark">
					A csomagpontokat most nem tudjuk betölteni.
					<button type="button" class="underline" onclick={reset}>Újra</button>
				</p>
			{/snippet}
		</svelte:boundary>
	{/if}
{/if}
