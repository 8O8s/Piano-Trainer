<script>
	import { tick } from 'svelte';
	import { afterNavigate, goto } from '$app/navigation';
	import { page } from '$app/state';
	import ProgressBar from '#lib/components/ProgressBar.svelte';
	import SongCover from '#lib/components/SongCover.svelte';

	/** @type {import('./$types').PageProps} */
	let { data } = $props();

	// Kept in state, because the parameters are removed from the address right after showing the message
	let deleted = $state(page.url.searchParams.has('geloescht'));
	let savedId = $state(page.url.searchParams.get('gespeichert'));

	/** @type {HTMLUListElement | undefined} */
	let list = $state();

	afterNavigate(async (navigation) => {
		if (navigation.type === 'popstate') {
			// Going back restores the original address, but the message was already shown
			deleted = false;
			savedId = null;
			return;
		}
		if (navigation.shallow) return; // our own address clean-up below

		const url = new URL(page.url);
		deleted = url.searchParams.has('geloescht');
		savedId = url.searchParams.get('gespeichert');
		if (!deleted && !savedId) return;

		await tick();
		list?.querySelector('.saved')?.scrollIntoView({ block: 'center' });

		// Without the parameters a reload does not show the message again
		url.searchParams.delete('geloescht');
		url.searchParams.delete('gespeichert');
		await goto(url, { shallow: true, replace: true });
	});
</script>

<svelte:head>
	<title>Katalog – Piano-Trainer</title>
</svelte:head>

<h1>Katalog</h1>

{#if deleted}
	<p class="notice" role="status">Song gelöscht</p>
{:else if savedId}
	<p class="notice" role="status">Änderungen gespeichert</p>
{/if}

<section class="panel">
	{#if data.dbError}
		<p class="message error" role="alert">
			Die Datenbank ist im Moment nicht erreichbar. Bitte versuche es später nochmals.
		</p>
	{:else if data.songs.length === 0}
		<p class="message">
			Noch keine Songs – <a href="/import">importiere deine erste MIDI-Datei</a>
		</p>
	{:else}
		<ul class="song-list" bind:this={list}>
			{#each data.songs as song (song.id)}
				<li class:saved={song.id === savedId}>
					<div class="thumbnail"><SongCover {song} /></div>
					<div class="song-info">
						{#if song.id === savedId}
							<span class="saved-label">Gerade gespeichert</span>
						{/if}
						<span class="song-name">
							{song.title}{#if song.composer}&nbsp;– {song.composer}{/if}
						</span>
						{#if song.stageCount > 0}
							<ProgressBar done={song.doneCount} total={song.stageCount} />
						{/if}
					</div>
					<span class="buttons">
						<a class="edit-button" href="/songs/{song.id}/bearbeiten">Bearbeiten</a>
						<!-- Preload only on tap: loading the practice page updates lastPracticedAt -->
						<a class="practice-button" href="/songs/{song.id}" data-sveltekit-preload-data="tap">Üben</a>
					</span>
				</li>
			{/each}
		</ul>
	{/if}
</section>

<style>
	.panel {
		background: #f4f4f4;
		padding: clamp(1rem, 2.5vw, 1.5rem);
		border-radius: 4px;
	}

	.song-list {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.song-list li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.75rem 1rem;
		background: #d9d9d9;
	}

	.song-list li.saved {
		background: #e3f4ea;
		outline: 3px solid var(--color-accent);
	}

	.saved-label {
		color: #0a5732;
		font-weight: bold;
	}

	.thumbnail {
		flex-shrink: 0;
		width: 5.5rem;
	}

	.song-info {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		/* Fill the space next to the buttons, so the bar width does not depend on the title */
		flex: 1;
		min-width: 0;
		/* Fits «10 von 25 Etappen», so all bars in the list have the same width */
		--progress-text-width: 8.5rem;
		--progress-bar-width: 6rem;
		--progress-wrap: wrap;
	}

	.song-name {
		font-size: 1.125rem;
		overflow-wrap: anywhere;
	}

	.notice {
		/* Stays visible below the sticky navbar (68px) when the page scrolls to the saved song */
		position: sticky;
		top: calc(68px + env(safe-area-inset-top));
		z-index: 1;
		padding: 0.75rem 1rem;
		background: #e3f4ea;
		border-left: 4px solid var(--color-accent);
		font-size: 1.125rem;
	}

	.buttons {
		display: flex;
		flex-shrink: 0;
		gap: 0.75rem;
	}

	.edit-button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 44px;
		padding: 0 1rem;
		background: #fff;
		color: var(--color-text);
		text-decoration: none;
		font-size: 1.125rem;
		-webkit-tap-highlight-color: transparent;
	}

	@media (hover: hover) {
		.edit-button:hover {
			background: var(--color-surface);
		}
	}

	.edit-button:focus-visible {
		outline: 3px solid var(--color-text);
		outline-offset: 3px;
	}

	/* Narrow portrait / split view: buttons go below the title */
	@media (max-width: 600px) {
		.song-list li {
			flex-wrap: wrap;
		}

		.thumbnail {
			width: 4.5rem;
		}

		.buttons {
			flex-basis: 100%;
			justify-content: flex-end;
		}
	}

	.practice-button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		/* Comfortable touch target for tablets */
		min-height: 44px;
		min-width: 6rem;
		padding: 0 1.25rem;
		background: var(--color-accent);
		color: #fff;
		text-decoration: none;
		font-size: 1.25rem;
		-webkit-tap-highlight-color: transparent;
	}

	.practice-button:active {
		filter: brightness(0.9);
	}

	@media (hover: hover) {
		.practice-button:hover {
			filter: brightness(0.9);
		}
	}

	.practice-button:focus-visible,
	.message a:focus-visible {
		outline: 3px solid var(--color-text);
		outline-offset: 3px;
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
</style>
