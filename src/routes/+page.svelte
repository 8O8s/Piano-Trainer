<script>
	import MidiImportForm from '#lib/components/MidiImportForm.svelte';
	import SongCard from '#lib/components/SongCard.svelte';

	/** @type {import('./$types').PageProps} */
	let { data } = $props();
</script>

<svelte:head>
	<title>Piano-Trainer</title>
</svelte:head>

<section class="recent" aria-labelledby="recent-heading">
	<h1 id="recent-heading">Weiter lernen</h1>

	<div class="panel">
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
	<h2 id="import-heading">Neuen Song importieren</h2>
	<MidiImportForm />
</section>

<style>
	.panel {
		padding: clamp(1rem, 2.5vw, 1.5rem);
		background: #f4f4f4;
		border-radius: 4px;
	}

	.cards {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 14rem), 1fr));
		gap: clamp(1rem, 2.5vw, 1.5rem);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.message {
		margin: 0;
		font-size: 1.125rem;
	}

	.message a {
		color: var(--color-text);
	}

	.error {
		color: #b00020;
	}

	.import {
		margin-top: 2.5rem;
	}

	h2 {
		font-weight: normal;
		font-size: clamp(1.25rem, 2.5vw, 1.5rem);
		margin: 0 0 1rem;
	}
</style>
