<script>
	import MidiImportForm from '#lib/components/MidiImportForm.svelte';
	import SongCard from '#lib/components/SongCard.svelte';
	import StaffOrnament from '#lib/components/StaffOrnament.svelte';

	/** @type {import('./$types').PageProps} */
	let { data } = $props();
</script>

<svelte:head>
	<title>Piano-Trainer</title>
</svelte:head>

<section class="recent" aria-labelledby="recent-heading">
	<div class="heading">
		<h1 id="recent-heading">Weiter lernen</h1>
		<div class="ornament"><StaffOrnament /></div>
	</div>

	<div>
		{#if data.dbError}
			<p class="message error" role="alert">
				Die Datenbank ist im Moment nicht erreichbar. Bitte versuche es später nochmals.
			</p>
		{:else if data.recentSongs.length === 0}
			<p class="message">
				Du hast noch keinen Song geübt. Wähle einen Song im <a href="/katalog">Katalog</a> oder
				importiere unten deine erste MIDI-Datei.
			</p>
		{:else}
			<ul class="cards">
				{#each data.recentSongs as song (song.id)}
					<li><SongCard {song} /></li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<section class="import" aria-labelledby="import-heading">
	<h2 id="import-heading" class="section-title">Neuen Song importieren</h2>
	<MidiImportForm />
</section>

<style>
	/* The title sits on a fine line that runs into the drawing */
	.heading {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: var(--space-5);
		margin-bottom: var(--space-5);
		border-bottom: 1px solid var(--color-line);
	}

	.heading h1 {
		margin-bottom: var(--space-3);
	}

	.ornament {
		margin-bottom: var(--space-2);
		color: var(--color-text-secondary);
	}

	@media (max-width: 600px) {
		.ornament {
			display: none;
		}
	}

	.cards {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 15rem), 1fr));
		gap: var(--space-5);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.message {
		max-width: 65ch;
		margin: 0;
		font-size: var(--text-l);
		text-wrap: pretty;
	}

	.message a {
		color: var(--color-accent-text);
	}

	.error {
		color: var(--color-error);
	}

	.import {
		margin-top: var(--space-7);
		padding-top: var(--space-5);
		border-top: 1px solid var(--color-line);
	}
</style>
