<script>
	/**
	 * Piano connection, start button, feedback and result of the wait mode.
	 *
	 * @typedef {Object} Props
	 * @property {'off' | 'on' | 'done'} phase
	 * @property {boolean} whole Whole song instead of a stage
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
		whole,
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
			<button type="button" class="button" onclick={onend}>Warte-Modus beenden</button>
		{:else}
			<button type="button" class="button" onclick={onstart} disabled={!canStart}>
				{phase === 'done' ? 'Nochmals spielen' : 'Warte-Modus starten'}
			</button>
		{/if}

		{#if devices?.length}
			<span class="device"><span aria-hidden="true">✓</span> Verbunden: {devices.join(', ')}</span>
		{:else if devices}
			<span class="device">Kein Klavier gefunden. Schliesse es an und schalte es ein.</span>
		{:else}
			<button type="button" class="button" onclick={onconnect} disabled={connecting}>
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
			{#if whole}Er beginnt an der gewählten Stelle.{/if}
		</p>
	{:else if phase === 'on'}
		<p class="wanted">
			Spiele: <strong>{wanted}</strong>
			<span class="count">({done} von {total} Tönen)</span>
		</p>
		<p class="feedback" class:wrong={feedbackWrong} role="status">{feedback}</p>
	{:else}
		<p class="result" role="status">
			{whole ? 'Song' : 'Etappe'} gespielt! {firstTry} von {total}
			{total === 1 ? 'Ton' : 'Tönen'} beim ersten Versuch richtig.
		</p>
	{/if}
</section>

<style>
	.wait {
		padding: var(--space-3) var(--space-4);
		background: var(--color-surface);
		border-radius: var(--radius-m);
		box-shadow: var(--shadow-1);
	}

	h2 {
		margin: 0 0 var(--space-2);
		font-size: var(--text-l);
		font-weight: 600;
		line-height: 1.3;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-3);
	}

	p {
		margin: var(--space-2) 0 0;
	}

	.hint,
	.count {
		color: var(--color-text-secondary);
	}

	.hint {
		max-width: 70ch;
		font-size: var(--text-s);
		text-wrap: pretty;
	}

	.count {
		font-variant-numeric: tabular-nums;
	}

	.notice {
		padding: var(--space-2) var(--space-3);
		border-left: 4px solid var(--color-notice-line);
		border-radius: var(--radius-s);
		background: var(--color-notice-soft);
		color: var(--color-on-notice-soft);
	}

	.wanted {
		font-size: var(--text-xl);
		line-height: 1.3;
	}

	.wanted .count {
		font-size: var(--text-m);
	}

	.feedback {
		/* Keeps its line while empty, so nothing below moves */
		min-height: 1.5em;
		margin-top: var(--space-1);
		color: var(--color-accent-text);
		font-weight: 600;
	}

	.feedback.wrong {
		color: var(--color-error);
	}

	.result {
		padding: var(--space-2) var(--space-3);
		border-left: 4px solid var(--color-accent-text);
		border-radius: var(--radius-s);
		background: var(--color-accent-soft);
		color: var(--color-on-accent-soft);
	}
</style>
