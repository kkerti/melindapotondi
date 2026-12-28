<script lang="ts" generics="T extends { id: string }">
	import type { Snippet } from 'svelte';

	type Props = {
		items: T[];
		/** The visible slide. Follows swiping; to change it from outside call goTo(). */
		index: number;
		slide: Snippet<[T, number]>;
		class?: string;
	};
	let { items, index = $bindable(), slide, class: className }: Props = $props();

	let track: HTMLElement;

	export function goTo(target: number, behavior: ScrollBehavior = 'auto') {
		const clamped = Math.max(0, Math.min(items.length - 1, target));
		track.scrollTo({ left: clamped * track.clientWidth, behavior });
	}

	function onscroll() {
		index = Math.round(track.scrollLeft / track.clientWidth);
	}
</script>

<div
	bind:this={track}
	{onscroll}
	class={[
		'flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] motion-safe:scroll-smooth',
		className
	]}
>
	{#each items as item, i (item.id)}
		<div class="h-full w-full shrink-0 snap-center snap-always">{@render slide(item, i)}</div>
	{/each}
</div>
