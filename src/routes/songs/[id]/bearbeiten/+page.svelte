<script>
	import { page } from '$app/state';

	/** @type {import('./$types').PageProps} */
	let { data } = $props();

	const imported = $derived(page.url.searchParams.has('importiert'));
</script>

<svelte:head>
	<title>{data.song.title} bearbeiten – Piano-Trainer</title>
</svelte:head>

{#if imported}
	<p class="success" role="status">Song importiert</p>
{/if}

<h1>{data.song.title}</h1>

<p>
	{data.song.stageCount}
	{data.song.stageCount === 1 ? 'Etappe' : 'Etappen'} à 4 Takte erstellt.
</p>
<p class="hint">Titel und Komponist kannst du hier bald bearbeiten.</p>

<style>
	.success {
		padding: 0.75rem 1rem;
		background: #e3f4ea;
		border-left: 4px solid var(--color-accent);
		font-size: 1.125rem;
	}

	.hint {
		color: #555;
	}
</style>
