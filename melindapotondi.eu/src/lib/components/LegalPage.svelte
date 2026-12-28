<script lang="ts">
	import type { Snippet } from 'svelte';

	let { title, children }: { title: string; children: Snippet } = $props();
</script>

<!-- Frame of /aszf and /adatkezeles. <mark> is for what the owner still has to fill in. -->
<svelte:head>
	<title>{title} | Melinda Potondi</title>
</svelte:head>

<article
	class="mx-auto max-w-3xl space-y-4 [&_a]:underline [&_a]:hover:text-clay-dark [&_h2]:mt-10 [&_h2]:text-2xl [&_li]:mt-1 [&_mark]:bg-sand [&_mark]:font-bold [&_mark]:text-clay-dark [&_ul]:list-disc [&_ul]:pl-6"
>
	<h1 class="text-4xl sm:text-5xl">{title}</h1>
	<p role="note" class="rounded-2xl border-2 border-clay bg-paper p-4">
		<strong>Sablon, még nem végleges.</strong> A szöveget az indulás előtt át kell nézni (lehetőleg jogásszal),
		és ki kell tölteni a <mark>[SZÖGLETES ZÁRÓJELBEN]</mark> álló részeket.
	</p>
	{@render children()}
</article>
