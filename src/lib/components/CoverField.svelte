<script>
	import { onDestroy } from 'svelte';
	import SongCover from '#lib/components/SongCover.svelte';
	import { COVER_TYPES } from '#lib/cover.js';
	import { ImageError, prepareCover } from '#lib/image.js';

	/**
	 * @typedef {Object} Props
	 * @property {{ id: string, title: string, composer: string, coverVersion: number | null }} song
	 * @property {string} [serverError]
	 * @property {boolean} [busy] True while an image is being prepared
	 */

	/** @type {Props} */
	let { song, serverError, busy = $bindable(false) } = $props();

	/** @type {Blob | null} */
	let blob = $state.raw(null);
	let previewUrl = $state('');
	let removed = $state(false);
	let error = $state('');

	const hasImage = $derived(previewUrl !== '' || (song.coverVersion !== null && !removed));
	const src = $derived(previewUrl || (removed ? null : undefined));

	function clearPreview() {
		if (previewUrl) URL.revokeObjectURL(previewUrl);
		previewUrl = '';
		blob = null;
	}

	/** @param {Event & { currentTarget: HTMLInputElement }} event */
	async function onFileSelected(event) {
		const input = event.currentTarget;
		const file = input.files?.[0];
		if (!file) return;

		error = '';
		busy = true;
		try {
			const prepared = await prepareCover(file);
			clearPreview();
			blob = prepared;
			previewUrl = URL.createObjectURL(prepared);
			removed = false;
		} catch (err) {
			// The previous image stays selected
			error = err instanceof ImageError ? err.message : 'Das Bild konnte nicht gelesen werden.';
		} finally {
			busy = false;
			input.value = ''; // the same file can be chosen again
		}
	}

	function remove() {
		clearPreview();
		error = '';
		removed = song.coverVersion !== null;
	}

	/**
	 * Adds the prepared image or its removal to the form data before sending.
	 * @param {FormData} formData
	 */
	export function addTo(formData) {
		if (blob) formData.set('cover', blob, 'cover.jpg');
		else if (removed) formData.set('removeCover', '1');
	}

	onDestroy(clearPreview);
</script>

<div class="field" role="group" aria-labelledby="cover-label">
	<span id="cover-label">Deckbild</span>
	<div class="row">
		<div class="preview"><SongCover {song} {src} /></div>
		<div class="side">
			<div class="buttons">
				<label class="button" class:disabled={busy}>
					{busy ? 'Wird verkleinert …' : hasImage ? 'Bild ersetzen' : 'Bild wählen'}
					<!-- No name: only the scaled-down image is sent, see addTo() -->
					<input
						type="file"
						accept={COVER_TYPES.join(',')}
						disabled={busy}
						aria-describedby="cover-hint{error || serverError ? ' cover-error' : ''}"
						onchange={onFileSelected}
					/>
				</label>
				{#if hasImage}
					<button type="button" class="button" disabled={busy} onclick={remove}>
						Bild entfernen
					</button>
				{/if}
			</div>
			<p id="cover-hint" class="hint">
				JPG, PNG oder WebP. Verwende nur eigene oder frei lizenzierte Bilder.
				{#if !hasImage}Ohne Bild gestaltet die App ein Deckbild.{/if}
			</p>
			{#if error || serverError}
				<p id="cover-error" class="field-error" role="alert">{error || serverError}</p>
			{/if}
		</div>
	</div>
</div>

<style>
	.field {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		margin-bottom: 1.25rem;
		font-size: 1.05rem;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
	}

	.preview {
		width: 12rem;
	}

	.side {
		flex: 1 1 15rem;
	}

	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
	}

	.button {
		position: relative;
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		padding: 0 1rem;
		border: 1px solid #888;
		background: #fff;
		color: var(--color-text);
		font: inherit;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}

	.button:disabled,
	.button.disabled {
		opacity: 0.6;
		cursor: progress;
	}

	/* Invisible, but still reachable with the keyboard */
	.button input {
		position: absolute;
		inset: 0;
		width: 100%;
		opacity: 0;
		cursor: inherit;
	}

	.button:focus-visible,
	.button:has(input:focus-visible) {
		outline: 3px solid var(--color-text);
		outline-offset: 3px;
	}

	.hint {
		margin: 0.6rem 0 0;
		color: #555;
		font-size: 1rem;
	}

	.field-error {
		margin: 0.4rem 0 0;
		color: #b00020;
	}
</style>
