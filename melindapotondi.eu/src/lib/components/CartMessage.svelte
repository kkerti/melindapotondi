<script lang="ts">
	type Props = {
		result?: { status: 'ok' | 'locked' } | { status: 'error'; message: string };
		/** The request itself failed, so there is no result */
		failed?: boolean;
	};
	let { result, failed = false }: Props = $props();
</script>

<!-- Outcome of a cart change. Success needs no words: the cart shows it. -->
{#if failed}
	<p class="text-clay-dark">Valami hiba történt. Kérjük, próbáld újra.</p>
{:else if result?.status === 'locked'}
	<p class="text-clay-dark">
		<!-- No preload: loading /checkout unlocks the order -->
		Fizetés folyamatban…
		<a href="/checkout" data-sveltekit-preload-data="false" class="underline">
			Vissza a pénztárhoz
		</a>
	</p>
{:else if result?.status === 'error'}
	<p class="text-clay-dark">{result.message}</p>
{/if}
