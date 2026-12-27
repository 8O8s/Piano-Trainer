<script>
	/**
	 * Piano connection, start button, feedback and result of the wait mode.
	 *
	 * @typedef {Object} Props
	 * @property {'off' | 'on' | 'done'} phase
	 * @property {boolean} canStart
	 * @property {string} wanted Names of the keys still to be played
	 * @property {string} feedback Reaction to the last key
	 * @property {boolean} feedbackWrong
	 * @property {number} done Notes played so far
	 * @property {number} total
	 * @property {number} firstTry Notes that were right at the first try
	 * @property {string[] | null} devices Names of the connected pianos, null before connecting
	 * @property {boolean} connecting
	 * @property {string} notice Problem with the connection
	 * @property {() => void} onconnect
	 * @property {() => void} onstart
	 * @property {() => void} onend
	 */

	/** @type {Props} */
	let {
		phase,
		canStart,
		wanted,
		feedback,
		feedbackWrong,
		done,
		total,
		firstTry,
		devices,
		connecting,
		notice,
		onconnect,
		onstart,
		onend
	} = $props();
</script>

<section class="wait" aria-labelledby="wait-heading">
	<h2 id="wait-heading">Selbst spielen</h2>
	<div class="row">
		{#if phase === 'on'}
			<button type="button" onclick={onend}>Warte-Modus beenden</button>
		{:else}
			<button type="button" onclick={onstart} disabled={!canStart}>
				{phase === 'done' ? 'Nochmals spielen' : 'Warte-Modus starten'}
			</button>
		{/if}

		{#if devices?.length}
			<span class="device"><span aria-hidden="true">✓</span> Verbunden: {devices.join(', ')}</span>
		{:else if devices}
			<span class="device">Kein Klavier gefunden. Schliesse es an und schalte es ein.</span>
		{:else}
			<button type="button" onclick={onconnect} disabled={connecting}>
				{connecting ? 'Wird verbunden …' : 'Klavier verbinden'}
			</button>
		{/if}
	</div>

	{#if notice}
		<p class="notice" role="alert">{notice}</p>
	{/if}

	{#if phase === 'off'}
		<p class="hint">
			Der Song wartet bei jedem Ton, bis du die richtigen Tasten gespielt hast: auf deinem Klavier
			oder auf der Klaviatur unten.
		</p>
	{:else if phase === 'on'}
		<p class="wanted">
			Spiele: <strong>{wanted}</strong>
			<span class="count">({done} von {total} Tönen)</span>
		</p>
		<p class="feedback" class:wrong={feedbackWrong} role="status">{feedback}</p>
	{:else}
		<p class="result" role="status">
			Etappe gespielt! {firstTry} von {total}
			{total === 1 ? 'Ton' : 'Tönen'} beim ersten Versuch richtig.
		</p>
	{/if}
</section>

<style>
	.wait {
		margin-bottom: 1rem;
		padding: 0.9rem 1rem;
		background: #f4f4f4;
		border-radius: 6px;
	}

	h2 {
		margin: 0 0 0.6rem;
		font-size: 1.15rem;
		font-weight: normal;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem 1.25rem;
	}

	button {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		padding: 0 1rem;
		border: 1px solid #999;
		background: #fff;
		/* Safari on iPad does not use the page's text colour for buttons */
		color: var(--color-text);
		font: inherit;
		font-size: 1.05rem;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}

	button:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	button:focus-visible {
		outline: 3px solid var(--color-text);
		outline-offset: 3px;
	}

	p {
		margin: 0.6rem 0 0;
	}

	.hint,
	.count {
		color: #555;
	}

	.notice {
		padding: 0.6rem 0.8rem;
		background: #fff3cd;
		border-left: 4px solid #c28a00;
	}

	.wanted {
		font-size: 1.15rem;
	}

	.feedback {
		/* Keeps its line while empty, so the notes below do not move */
		min-height: 1.4em;
		color: #0a5732;
	}

	.feedback.wrong {
		color: #b00020;
	}

	.result {
		padding: 0.75rem 1rem;
		background: #e3f4ea;
		border-left: 4px solid var(--color-accent);
		font-size: 1.15rem;
	}
</style>
