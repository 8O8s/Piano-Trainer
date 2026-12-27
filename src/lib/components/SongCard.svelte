<script>
	import ProgressBar from '#lib/components/ProgressBar.svelte';
	import SongCover from '#lib/components/SongCover.svelte';

	/** @type {{ song: { id: string, title: string, composer: string, stageCount: number, doneCount: number, coverVersion: number | null } }} */
	let { song } = $props();
</script>

<!-- Preload only on tap: loading the practice page updates lastPracticedAt -->
<a class="card" href="/songs/{song.id}" data-sveltekit-preload-data="tap">
	<span class="cover"><SongCover {song} /></span>
	<span class="text">
		<span class="title">{song.title}</span>
		{#if song.composer}
			<span class="composer">{song.composer}</span>
		{/if}
		{#if song.stageCount > 0}
			<span class="progress">
				<ProgressBar done={song.doneCount} total={song.stageCount} />
			</span>
		{/if}
	</span>
</a>

<style>
	.card {
		--cover-radius: 0;
		display: flex;
		flex-direction: column;
		height: 100%;
		border: 1px solid var(--color-line);
		border-radius: var(--radius-m);
		background: var(--color-surface);
		color: var(--color-text);
		text-decoration: none;
		overflow: hidden;
		-webkit-tap-highlight-color: transparent;
		transition:
			box-shadow var(--duration-fast) ease-out,
			border-color var(--duration-fast) ease-out;
	}

	@media (hover: hover) {
		.card:hover {
			border-color: var(--color-control-line);
			box-shadow: var(--shadow-2);
		}
	}

	.card:active {
		background: var(--color-surface-raised);
	}

	.text {
		display: flex;
		flex: 1;
		flex-direction: column;
		padding: var(--space-3) var(--space-4) var(--space-4);
	}

	.title {
		font-family: var(--font-title);
		font-size: 1.25rem;
		line-height: 1.3;
		overflow-wrap: anywhere;
	}

	.composer {
		color: var(--color-text-secondary);
	}

	.progress {
		margin-top: auto;
		padding-top: var(--space-3);
	}
</style>
