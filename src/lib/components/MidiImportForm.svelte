<script>
	import { enhance } from '$app/forms';
	import { page } from '$app/state';

	let submitting = $state(false);
	/** @type {FileList | undefined} */
	let files = $state();

	/** @type {HTMLInputElement | undefined} */
	let input = $state();
	let dragDepth = $state(0); // counter, so moving over child elements does not flicker
	let onlyFirstUsed = $state(false);

	const dragging = $derived(dragDepth > 0);
	const fileName = $derived(files?.[0]?.name ?? '');
	// Errors come from the /import action, also when the form is embedded on another page
	const error = $derived(/** @type {{ error?: string } | null} */ (page.form)?.error);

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
		// The /import action checks the extension, as for a file chosen via the dialog.
		const transfer = new DataTransfer();
		transfer.items.add(dropped[0]);
		input.files = transfer.files;
		files = input.files;
		onlyFirstUsed = dropped.length > 1;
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
				{fileName || 'MIDI-Datei auswählen oder hierher ziehen (.mid oder .midi)'}
			{/if}
		</span>
		<input
			type="file"
			name="midi"
			accept=".mid,.midi,audio/midi,audio/x-midi"
			bind:files
			bind:this={input}
			onchange={() => (onlyFirstUsed = false)}
			aria-describedby={error ? 'import-error' : undefined}
		/>
	</label>

	{#if onlyFirstUsed}
		<p class="hint" role="status">Es wird nur die erste Datei importiert.</p>
	{/if}

	{#if error}
		<p id="import-error" class="error" role="alert">{error}</p>
	{/if}

	<button type="submit" disabled={submitting}>
		{#if submitting}
			<span class="spinner" aria-hidden="true"></span>
			Wird importiert …
		{:else}
			Importieren
		{/if}
	</button>
</form>

<style>
	form {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1rem;
	}

	.dropzone {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.75rem;
		width: 100%;
		min-height: 10rem;
		padding: 1.5rem;
		background: #f2f2f2;
		border: 2px dashed transparent;
		border-radius: 16px;
		cursor: pointer;
		text-align: center;
		-webkit-tap-highlight-color: transparent;
	}

	.dropzone:focus-within {
		border-color: var(--color-text);
	}

	.dropzone.has-error {
		border-color: #b00020;
	}

	/* Visible change while a file is dragged over the field */
	.dropzone.dragging {
		border-color: var(--color-accent);
		background: #e3f4ea;
	}

	.dropzone.dragging svg {
		stroke: var(--color-accent);
	}

	.hint {
		margin: 0;
		color: #555;
	}

	svg {
		width: 3rem;
		height: 3rem;
		fill: none;
		stroke: var(--color-text);
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.dropzone-text {
		font-size: 1.125rem;
		overflow-wrap: anywhere;
	}

	/* Visually hidden but still focusable and usable by screen readers */
	input[type='file'] {
		position: absolute;
		width: 1px;
		height: 1px;
		opacity: 0;
		overflow: hidden;
	}

	button {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		min-height: 44px;
		padding: 0 1.5rem;
		border: none;
		background: var(--color-accent);
		color: #fff;
		font: inherit;
		font-size: 1.125rem;
		cursor: pointer;
	}

	button:disabled {
		opacity: 0.7;
		cursor: progress;
	}

	button:focus-visible {
		outline: 3px solid var(--color-text);
		outline-offset: 3px;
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
		color: #b00020;
	}
</style>
