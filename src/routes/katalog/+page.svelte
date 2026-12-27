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

<section>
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
							{song.title}{#if song.composer}<span class="composer">&nbsp;– {song.composer}</span>{/if}
						</span>
						{#if song.stageCount > 0}
							<ProgressBar done={song.doneCount} total={song.stageCount} />
						{/if}
					</div>
					<span class="buttons">
						<a class="button edit-button" href="/songs/{song.id}/bearbeiten">Bearbeiten</a>
						<!-- Preload only on tap: loading the practice page updates lastPracticedAt -->
						<a class="button primary practice-button" href="/songs/{song.id}" data-sveltekit-preload-data="tap">Üben</a>
					</span>
				</li>
			{/each}
		</ul>
	{/if}
</section>

<style>
	.song-list {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.song-list li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-4);
		padding: var(--space-3);
		padding-right: var(--space-4);
		border: 1px solid var(--color-line);
		/* 6px of the cover + 12px space around it */
		border-radius: 18px;
		background: var(--color-surface);
	}

	.song-list li.saved {
		border-color: var(--color-accent);
		background: var(--color-accent-soft);
		box-shadow: 0 0 0 2px var(--color-accent);
	}

	.saved-label {
		color: var(--color-on-accent-soft);
		font-size: var(--text-s);
		font-weight: 600;
	}

	.thumbnail {
		flex-shrink: 0;
		width: 6rem;
	}

	.song-info {
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
		/* Fill the space next to the buttons, so the scale width does not depend on the title */
		flex: 1;
		min-width: 0;
		/* Fits «10 von 25 Etappen», so all scales in the list have the same width */
		--progress-text-width: 8.5rem;
		--progress-bar-width: 8rem;
		--progress-wrap: wrap;
	}

	.song-name {
		font-family: var(--font-title);
		font-size: 1.25rem;
		line-height: 1.3;
		overflow-wrap: anywhere;
	}

	.composer {
		color: var(--color-text-secondary);
		font-family: var(--font-ui);
		font-size: var(--text-m);
	}

	.notice {
		/* Stays visible below the sticky navbar when the page scrolls to the saved song */
		position: sticky;
		top: calc(var(--navbar-height) + env(safe-area-inset-top));
		z-index: 1;
	}

	.buttons {
		display: flex;
		flex-shrink: 0;
		gap: var(--space-3);
	}

	.practice-button {
		min-width: 6rem;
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

	.message {
		margin: 0;
		font-size: var(--text-l);
	}

	.message a {
		color: var(--color-accent-text);
	}

	.error {
		color: var(--color-error);
	}
</style>
