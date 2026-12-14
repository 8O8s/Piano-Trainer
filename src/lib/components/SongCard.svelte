<script>
	import ProgressBar from '#lib/components/ProgressBar.svelte';

	/** @type {{ song: { id: string, title: string, composer: string, stageCount: number, doneCount: number } }} */
	let { song } = $props();
</script>

<!-- Preload only on tap: loading the practice page updates lastPracticedAt -->
<a class="card" href="/songs/{song.id}" data-sveltekit-preload-data="tap">
	<span class="cover" aria-hidden="true">♪</span>
	<span class="title">{song.title}</span>
	{#if song.composer}
		<span class="composer">{song.composer}</span>
	{/if}
	{#if song.stageCount > 0}
		<span class="progress">
			<ProgressBar done={song.doneCount} total={song.stageCount} />
		</span>
	{/if}
</a>

<style>
	.card {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		height: 100%;
		padding: 1rem;
		background: #fff;
		border: 1px solid #d6d6d6;
		border-radius: 12px;
		color: var(--color-text);
		text-decoration: none;
		-webkit-tap-highlight-color: transparent;
		transition: box-shadow 0.15s;
	}

	@media (hover: hover) {
		.card:hover {
			box-shadow: 0 2px 10px rgb(0 0 0 / 0.12);
		}
	}

	.card:active {
		background: #fafafa;
	}

	.card:focus-visible {
		outline: 3px solid var(--color-text);
		outline-offset: 3px;
	}

	.cover {
		display: flex;
		align-items: center;
		justify-content: center;
		aspect-ratio: 4 / 3;
		margin-bottom: 0.4rem;
		background: var(--color-cream);
		border-radius: 8px;
		font-size: 3rem;
		color: #8a8a70;
	}

	.title {
		font-size: 1.15rem;
		overflow-wrap: anywhere;
	}

	.composer {
		color: #555;
	}

	.progress {
		margin-top: auto;
		padding-top: 0.4rem;
	}

	@media (prefers-reduced-motion: reduce) {
		.card {
			transition: none;
		}
	}
</style>
