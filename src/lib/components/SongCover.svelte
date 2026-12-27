<script>
	import { coverDesign, coverUrl } from '#lib/cover.js';

	/**
	 * @typedef {Object} Props
	 * @property {{ id: string, title: string, composer: string, coverVersion: number | null }} song
	 * @property {string | null} [src] Overrides the stored image, e.g. for a preview; null shows the generated cover
	 */

	/** @type {Props} */
	let { song, src } = $props();

	const url = $derived(
		src !== undefined ? src : song.coverVersion ? coverUrl(song.id, song.coverVersion) : null
	);
	const design = $derived(coverDesign(song.title, song.composer));

	/** Address of an image that could not be loaded; the generated cover replaces it */
	let failedUrl = $state('');
</script>

<!-- Decorative: the title is always shown next to it -->
<span class="cover" aria-hidden="true">
	{#if url && url !== failedUrl}
		<img src={url} alt="" loading="lazy" decoding="async" onerror={() => (failedUrl = url)} />
	{:else}
		<svg viewBox="0 0 120 90" preserveAspectRatio="xMidYMid slice">
			<rect width="120" height="90" fill={design.background} />
			<g fill="none" stroke={design.shape} stroke-width="3" opacity="0.45">
				{#if design.pattern === 'circles'}
					{#each [18, 32, 46, 60, 74] as r (r)}
						<circle cx="104" cy="78" {r} />
					{/each}
				{:else if design.pattern === 'keys'}
					{#each [0, 1, 2, 3, 4, 5, 6, 7] as i (i)}
						<path d="M{i * 15 + 7.5} 90V58" />
						{#if i % 7 !== 2 && i % 7 !== 6}
							<path d="M{i * 15 + 15} 78V58" stroke-width="7" />
						{/if}
					{/each}
				{:else if design.pattern === 'waves'}
					{#each [12, 28, 44, 60, 76] as y (y)}
						<path d="M-10 {y}q17.5-14 35 0t35 0t35 0t35 0" />
					{/each}
				{:else}
					{#each [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as i (i)}
						<path d="M{i * 22 - 70} 90L{i * 22} 0" />
					{/each}
				{/if}
			</g>
			<text x="60" y="47" text-anchor="middle" dominant-baseline="central" fill="#fff">
				{design.letter}
			</text>
		</svg>
	{/if}
</span>

<style>
	.cover {
		position: relative;
		display: block;
		aspect-ratio: 4 / 3;
		overflow: hidden;
		border-radius: var(--cover-radius, var(--radius-s));
		background: var(--color-surface-raised);
	}

	/* Fine edge, so light images do not melt into the paper */
	.cover::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: inherit;
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.1);
	}

	img,
	svg {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	text {
		font-family: var(--font-title);
		font-size: 44px;
	}
</style>
