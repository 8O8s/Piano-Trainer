<script>
	import { enhance } from '$app/forms';
	import { page } from '$app/state';

	// Same limit as in the /import action, which still does the final check
	const MAX_FILE_SIZE = 2 * 1024 * 1024;

	let submitting = $state(false);
	let fileName = $state('');
	let fileError = $state(''); // problem found right after choosing, before submitting
	let serverErrorDismissed = $state(false); // choosing another file hides the old server error

	/** @type {HTMLInputElement | undefined} */
	let input = $state();
	let dragDepth = $state(0); // counter, so moving over child elements does not flicker
	let onlyFirstUsed = $state(false);

	const dragging = $derived(dragDepth > 0);
	// Server errors come from the /import action, also when the form is embedded on another page
	const serverError = $derived(/** @type {{ error?: string } | null} */ (page.form)?.error);
	const error = $derived(fileError || (serverErrorDismissed ? '' : serverError));

	/**
	 * Quick check of extension and size; returns a user-facing message or an empty string.
	 * @param {File} file
	 */
	function checkFile(file) {
		if (!/\.midi?$/i.test(file.name)) {
			return `${file.name} ist keine MIDI-Datei. Erlaubt sind .mid und .midi.`;
		}
		if (file.size > MAX_FILE_SIZE) return 'Die Datei ist zu gross (max. 2 MB).';
		return '';
	}

	/** Checks the file now in the input (chosen or dropped); a wrong file is not kept. */
	function onFileSelected() {
		if (!input) return;
		const file = input.files?.[0];
		onlyFirstUsed = false;
		serverErrorDismissed = true;
		fileError = file ? checkFile(file) : '';
		if (fileError) input.value = '';
		fileName = file && !fileError ? file.name : '';
	}

	/** @param {DragEvent} event */
	function onDragEnter(event) {
		if (!event.dataTransfer?.types.includes('Files')) return;
		event.preventDefault();
		dragDepth++;
	}

	/** @param {DragEvent} event */
	function onDragOver(event) {
		if (!event.dataTransfer?.types.includes('Files')) return;
		// Required, otherwise the browser does not allow dropping here
		event.preventDefault();
		event.dataTransfer.dropEffect = 'copy';
	}

	function onDragLeave() {
		dragDepth = Math.max(0, dragDepth - 1);
	}

	/** @param {DragEvent} event */
	function onDrop(event) {
		event.preventDefault();
		dragDepth = 0;
		const dropped = event.dataTransfer?.files;
		if (!dropped || dropped.length === 0 || !input) return;

		// Put the (first) dropped file into the real file input, so the normal form submit sends it.
		const transfer = new DataTransfer();
		transfer.items.add(dropped[0]);
		input.files = transfer.files;
		onFileSelected();
		onlyFirstUsed = dropped.length > 1 && !fileError;
	}
</script>

<form
	method="POST"
	action="/import"
	enctype="multipart/form-data"
	use:enhance={() => {
		submitting = true;
		return async ({ update }) => {
			await update();
			fileError = '';
			serverErrorDismissed = false;
			submitting = false;
		};
	}}
>
	<label
		class="dropzone"
		class:has-error={error}
		class:dragging
		ondragenter={onDragEnter}
		ondragover={onDragOver}
		ondragleave={onDragLeave}
		ondrop={onDrop}
	>
		<svg viewBox="0 0 48 48" aria-hidden="true">
			<path d="M24 6v26M14 22l10 10 10-10M8 30v10h32V30" />
		</svg>
		<span class="dropzone-text">
			{#if dragging}
				Datei hier loslassen
			{:else}
				{fileName || 'MIDI-Datei auswählen oder hierher ziehen'}
			{/if}
		</span>
		<input
			type="file"
			name="midi"
			accept=".mid,.midi,audio/midi,audio/x-midi"
			bind:this={input}
			onchange={onFileSelected}
			aria-invalid={error ? 'true' : undefined}
			aria-describedby={error ? 'import-formats import-error' : 'import-formats'}
		/>
	</label>

	<p id="import-formats" class="formats">Erlaubt: MIDI-Dateien (.mid, .midi), max. 2 MB</p>

	{#if onlyFirstUsed}
		<p class="hint" role="status">Es wird nur die erste Datei importiert.</p>
	{/if}

	{#if error}
		<p id="import-error" class="error" role="alert">{error}</p>
	{/if}

	<button type="submit" class="button primary" disabled={submitting}>
		{#if submitting}
			<span class="spinner" aria-hidden="true"></span>
			Wird importiert …
		{:else}
			Importieren
		{/if}
	</button>

	<details>
		<summary>Was ist eine MIDI-Datei?</summary>
		<p>
			Eine MIDI-Datei enthält keine Tonaufnahme wie eine MP3 und kein Notenblatt wie ein PDF. Sie
			speichert, welche Töne wann und wie lange gespielt werden. Daraus erstellt der Piano-Trainer
			deine Übungsetappen.
		</p>
		<p>
			Gemeinfreie Stücke findest du zum Beispiel beim
			<a href="https://www.mutopiaproject.org/" target="_blank" rel="noopener noreferrer"
				>Mutopia Project (neuer Tab)</a
			>.
		</p>
	</details>
</form>

<style>
	form {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-4);
	}

	.dropzone {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--space-3);
		width: 100%;
		min-height: 11rem;
		padding: var(--space-5);
		border: 2px dashed var(--color-control-line);
		border-radius: var(--radius-m);
		background: var(--color-surface);
		cursor: pointer;
		text-align: center;
		-webkit-tap-highlight-color: transparent;
		transition:
			border-color var(--duration-fast) ease-out,
			background-color var(--duration-fast) ease-out;
	}

	@media (hover: hover) {
		.dropzone:hover {
			border-color: var(--color-text);
		}
	}

	.dropzone:has(input:focus-visible) {
		outline: 3px solid var(--color-focus);
		outline-offset: 3px;
	}

	.dropzone.has-error {
		border-color: var(--color-error);
	}

	/* Visible change while a file is dragged over the field */
	.dropzone.dragging {
		border-style: solid;
		border-color: var(--color-accent);
		background: var(--color-accent-soft);
	}

	svg {
		width: 3rem;
		height: 3rem;
		fill: none;
		stroke: var(--color-accent-text);
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.dropzone-text {
		font-size: var(--text-l);
		overflow-wrap: anywhere;
	}

	.formats,
	.hint {
		margin: 0;
		color: var(--color-text-secondary);
		text-align: center;
	}

	details {
		width: 100%;
		max-width: 40rem;
		border-top: 1px solid var(--color-line);
	}

	summary {
		padding: 0.625rem 0; /* touch target of at least 44px */
		border-radius: var(--radius-s);
		cursor: pointer;
	}

	details p {
		margin: 0 0 var(--space-3);
		color: var(--color-text-secondary);
		text-wrap: pretty;
	}

	details a {
		color: var(--color-accent-text);
	}

	/* Visually hidden but still focusable and usable by screen readers */
	input[type='file'] {
		position: absolute;
		width: 1px;
		height: 1px;
		opacity: 0;
		overflow: hidden;
	}

	.button {
		min-width: 10rem;
	}

	.button:disabled {
		cursor: progress;
	}

	.spinner {
		width: 1em;
		height: 1em;
		border: 2px solid currentColor;
		border-right-color: transparent;
		border-radius: 50%;
		animation: spin 0.8s linear infinite;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.spinner {
			animation-duration: 2.4s;
		}
	}

	.error {
		margin: 0;
		max-width: 100%;
		overflow-wrap: anywhere;
		color: var(--color-error);
	}
</style>
