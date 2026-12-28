<script lang="ts">
	import type { RemoteFormField } from '$app/server';
	import type { HTMLInputAttributes } from 'svelte/elements';

	type Props = Omit<HTMLInputAttributes, 'type' | 'value'> & {
		field: RemoteFormField<string>;
		label: string;
		/** Initial value */
		value?: string;
		type?: 'text' | 'email' | 'tel';
	};
	let { field, label, value = '', type = 'text', class: className, ...rest }: Props = $props();

	const id = $props.id();
	const issue = $derived(field.issues()?.[0]);
</script>

<div class={className}>
	<label for={id} class="mb-1 block font-bold">{label}</label>
	<input
		{...rest}
		{...field.as(type, value)}
		{id}
		aria-describedby={issue ? `${id}-issue` : undefined}
		class="w-full rounded-2xl border-2 border-sand bg-paper px-4 py-3 aria-invalid:border-clay"
	/>
	{#if issue}
		<p id="{id}-issue" class="mt-1 text-sm text-clay-dark">{issue.message}</p>
	{/if}
</div>
