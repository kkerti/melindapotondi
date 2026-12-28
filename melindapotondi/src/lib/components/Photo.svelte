<script lang="ts">
	import type { HTMLImgAttributes } from 'svelte/elements';

	type Props = Omit<HTMLImgAttributes, 'src' | 'srcset'> & {
		/** Vendure asset `preview` URL */
		preview: string;
		alt: string;
		width: number;
		height: number;
		/** crop fills width x height, resize fits inside it */
		mode?: 'crop' | 'resize';
	};
	let { preview, width, height, mode = 'crop', ...rest }: Props = $props();

	function url(scale: number) {
		return `${preview}?w=${width * scale}&h=${height * scale}&mode=${mode}&format=webp`;
	}
</script>

<img
	{...rest}
	src={url(1)}
	srcset="{url(1)} 1x, {url(2)} 2x"
	width={mode === 'crop' ? width : undefined}
	height={mode === 'crop' ? height : undefined}
/>
