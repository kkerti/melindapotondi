<script lang="ts">
	import './layout.css';
	import { setCartDrawer } from '#lib/cart-drawer.ts';
	import CartButton from '#lib/components/CartButton.svelte';
	import CartDrawer from '#lib/components/CartDrawer.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	let drawer: CartDrawer;
	setCartDrawer({ open: () => drawer.open() });
</script>

<div class="flex min-h-dvh flex-col">
	<header class="sticky top-0 z-10 bg-cream">
		<div class="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
			<a href="/" class="font-display text-xl sm:text-2xl">Melinda Potondi</a>
			<CartButton />
		</div>
	</header>

	<main class="mx-auto w-full max-w-6xl grow px-4 py-8 sm:px-6 sm:py-12">
		{@render children()}
	</main>

	<footer class="mt-12 bg-sand">
		<div class="mx-auto max-w-6xl px-4 py-8 sm:px-6">
			<p>© {new Date().getFullYear()} Melinda Potondi</p>
			<a class="underline hover:text-clay-dark" href="mailto:hello@melindapotondi.eu">
				hello@melindapotondi.eu
			</a>
			<nav aria-label="Jogi információk" class="mt-4 flex flex-wrap gap-x-6 gap-y-2">
				<a class="underline hover:text-clay-dark" href="/aszf">Általános Szerződési Feltételek</a>
				<a class="underline hover:text-clay-dark" href="/adatkezeles">Adatkezelési tájékoztató</a>
			</nav>
		</div>
	</footer>
</div>

<CartDrawer bind:this={drawer} />
