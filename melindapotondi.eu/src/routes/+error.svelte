<script lang="ts">
	let { error }: { error: App.Error } = $props();

	const notFound = $derived(error.status === 404);
</script>

<svelte:head>
	<title>{notFound ? 'Nem található' : 'Hiba'} | Melinda Potondi</title>
</svelte:head>

<div class="py-16 text-center">
	<h1 class="text-4xl">{notFound ? 'Ezt az oldalt nem találjuk' : 'Valami hiba történt'}</h1>
	<p class="mt-4 text-muted">
		{notFound
			? 'Lehet, hogy megváltozott a címe, vagy a termék már elfogyott.'
			: 'Kérjük, próbáld újra egy kicsit később.'}
	</p>
	<a href="/" class="button mt-8">Vissza a főoldalra</a>
</div>
