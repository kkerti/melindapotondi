<script lang="ts">
	import { tick } from 'svelte';
	import Photo from './Photo.svelte';
	import Slider from './Slider.svelte';

	type Image = { id: string; preview: string };
	let { images, name }: { images: Image[]; name: string } = $props();

	let index = $state(0);
	let lightboxOpen = $state(false);
	let slider = $state<Slider<Image>>();
	let lightboxSlider = $state<Slider<Image>>();
	let dialog = $state<HTMLDialogElement>();

	const many = $derived(images.length > 1);

	async function openLightbox(i: number) {
		lightboxOpen = true;
		dialog?.showModal();
		await tick();
		lightboxSlider?.goTo(i, 'instant');
	}

	function onclose() {
		slider?.goTo(index, 'instant');
		lightboxOpen = false;
	}

	function onkeydown(event: KeyboardEvent) {
		const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
		if (!step) return;
		event.preventDefault();
		lightboxSlider?.goTo(index + step);
	}
</script>

{#snippet arrow(step: -1 | 1)}
	<button
		type="button"
		class="absolute top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-cream text-2xl text-ink hover:bg-sand disabled:opacity-30 sm:grid {step ===
		-1
			? 'left-4'
			: 'right-4'}"
		aria-label={step === -1 ? 'Előző kép' : 'Következő kép'}
		disabled={!images[index + step]}
		onclick={() => lightboxSlider?.goTo(index + step)}
	>
		{step === -1 ? '←' : '→'}
	</button>
{/snippet}

{#if images.length}
	<div>
		<Slider bind:this={slider} bind:index items={images} class="rounded-3xl bg-sand">
			{#snippet slide(image, i)}
				<button
					type="button"
					class="block w-full cursor-zoom-in"
					aria-label="{i + 1}. kép nagyítása"
					onclick={() => openLightbox(i)}
				>
					<Photo
						preview={image.preview}
						alt="{name}, {i + 1}. kép"
						width={800}
						height={800}
						loading={i === 0 ? 'eager' : 'lazy'}
						class="aspect-square w-full object-cover"
					/>
				</button>
			{/snippet}
		</Slider>

		{#if many}
			<div class="mt-4 flex gap-3 overflow-x-auto p-1">
				{#each images as image, i (image.id)}
					<button
						type="button"
						class={[
							'w-20 shrink-0 overflow-hidden rounded-2xl ring-2',
							i === index ? 'ring-clay' : 'ring-transparent hover:ring-sand'
						]}
						aria-label="{i + 1}. kép"
						aria-current={i === index}
						onclick={() => slider?.goTo(i)}
					>
						<Photo
							preview={image.preview}
							alt=""
							width={160}
							height={160}
							class="aspect-square w-full object-cover"
						/>
					</button>
				{/each}
			</div>
		{/if}
	</div>

	<dialog
		bind:this={dialog}
		{onclose}
		{onkeydown}
		aria-label="{name} képei"
		class="h-dvh max-h-none w-screen max-w-none bg-ink"
	>
		{#if lightboxOpen}
			<Slider bind:this={lightboxSlider} bind:index items={images} class="h-full">
				{#snippet slide(image, i)}
					<div class="flex h-full items-center justify-center p-4 sm:p-12">
						<Photo
							preview={image.preview}
							alt="{name}, {i + 1}. kép"
							width={1200}
							height={1200}
							mode="resize"
							loading="lazy"
							class="max-h-full max-w-full rounded-2xl object-contain"
						/>
					</div>
				{/snippet}
			</Slider>
			{#if many}
				{@render arrow(-1)}
				{@render arrow(1)}
				<p class="absolute inset-x-0 bottom-4 text-center text-cream">
					{index + 1} / {images.length}
				</p>
			{/if}
		{/if}
		<button
			type="button"
			class="absolute top-4 right-4 grid size-12 place-items-center rounded-full bg-cream text-2xl text-ink hover:bg-sand"
			aria-label="Bezárás"
			onclick={() => dialog?.close()}
		>
			×
		</button>
	</dialog>
{:else}
	<div class="aspect-square rounded-3xl bg-sand"></div>
{/if}
