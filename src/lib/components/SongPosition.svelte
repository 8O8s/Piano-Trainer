<script>
	import { formatTime } from '#lib/playback.js';

	/**
	 * Shows the place in the whole song and moves to another one.
	 *
	 * @typedef {Object} Props
	 * @property {number} position Seconds since the start of the song
	 * @property {number} duration Length of the song in seconds
	 * @property {number} stage Number of the stage at the position
	 * @property {number} stageCount
	 * @property {number | null} previous Where «Vorherige Etappe» leads, null if it has no effect
	 * @property {number | null} next Where «Nächste Etappe» leads, null in the last stage
	 * @property {(seconds: number) => void} onmove Called again and again while the slider is moved
	 * @property {() => void} onmoved Called when the new place is chosen
	 */

	/** @type {Props} */
	let { position, duration, stage, stageCount, previous, next, onmove, onmoved } = $props();

	// The slider moves once per second like the time, because browsers take long to draw it
	const step = $derived(Math.min(1, duration / 100));
	const shown = $derived(step > 0 ? Math.round(position / step) * step : 0);
	const place = $derived(`Etappe ${stage} von ${stageCount}`);

	/** @param {number | null} seconds */
	function jump(seconds) {
		if (seconds === null) return;
		onmove(seconds);
		onmoved();
	}

	// Safari on iPad only moves a slider if one hits the small thumb. That is why touches are handled
	// here: a tap or a horizontal movement anywhere on the slider chooses the place.
	const THUMB_WIDTH = 16; // px, about; the middle of the thumb cannot reach the very ends
	const MIN_MOVEMENT = 6; // px, below it is a tap
	/** @type {number | null} */
	let touchedAt = null;

	/** @param {PointerEvent & { currentTarget: HTMLInputElement }} event */
	function secondsAt({ clientX, currentTarget }) {
		const { left, width } = currentTarget.getBoundingClientRect();
		const share = (clientX - left - THUMB_WIDTH / 2) / (width - THUMB_WIDTH);
		return Math.min(1, Math.max(0, share)) * duration;
	}

	/** @param {PointerEvent & { currentTarget: HTMLInputElement }} event */
	function touchStart(event) {
		touchedAt = event.pointerType === 'touch' && event.isPrimary ? event.clientX : null;
	}

	/** @param {PointerEvent & { currentTarget: HTMLInputElement }} event */
	function touchMove(event) {
		if (touchedAt === null || Math.abs(event.clientX - touchedAt) < MIN_MOVEMENT) return;
		touchedAt = -Infinity; // from now on, every movement counts
		onmove(secondsAt(event));
	}

	/** @param {PointerEvent & { currentTarget: HTMLInputElement }} event */
	function touchEnd(event) {
		if (touchedAt !== null) onmove(secondsAt(event));
		touchedAt = null;
		onmoved();
	}

	function touchCancel() {
		touchedAt = null; // the page is being scrolled instead
		onmoved();
	}
</script>

<div class="song-position">
	<div class="track">
		<button
			type="button"
			class="jump"
			aria-label="Vorherige Etappe"
			title="Vorherige Etappe"
			disabled={previous === null}
			onclick={() => jump(previous)}
		>
			<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3h2v10H3zM13 3v10L6 8z" /></svg>
		</button>
		<input
			type="range"
			min="0"
			max={duration}
			step="any"
			value={shown}
			aria-label="Stelle im Song"
			aria-valuetext="{formatTime(position)} von {formatTime(duration)}, {place}"
			oninput={(event) => onmove(event.currentTarget.valueAsNumber)}
			onchange={onmoved}
			onpointerdown={touchStart}
			onpointermove={touchMove}
			onpointerup={touchEnd}
			onpointercancel={touchCancel}
		/>
		<button
			type="button"
			class="jump"
			aria-label="Nächste Etappe"
			title="Nächste Etappe"
			disabled={next === null}
			onclick={() => jump(next)}
		>
			<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M11 3h2v10h-2zM3 3v10l7-5z" /></svg>
		</button>
	</div>
	<p class="place">
		<span>{formatTime(position)} / {formatTime(duration)}</span>
		<strong>{place}</strong>
	</p>
</div>

<style>
	.song-position {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0 var(--space-3);
		padding: var(--space-1) var(--space-3);
		background: var(--color-surface);
	}

	.track {
		display: flex;
		flex: 1 1 16rem;
		align-items: center;
		gap: var(--space-2);
	}

	input {
		flex: 1;
		min-width: 0;
		height: 44px;
		margin: 0;
		accent-color: var(--color-selected);
		cursor: pointer;
		/* Horizontal movements belong to the slider, vertical ones scroll the page */
		touch-action: pan-y;
	}

	.jump {
		display: inline-flex;
		flex: none;
		align-items: center;
		justify-content: center;
		width: 44px;
		height: 44px;
		padding: 0;
		border: none;
		border-radius: var(--radius-s);
		background: none;
		/* Safari on iPad does not use the page's text colour for buttons */
		color: var(--color-text);
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}

	.jump:disabled {
		opacity: 0.4;
		cursor: not-allowed;
	}

	.jump svg {
		width: 1rem;
		height: 1rem;
		fill: currentColor;
	}

	@media (hover: hover) {
		.jump:not(:disabled):hover {
			background: var(--color-surface-raised);
		}
	}

	.place {
		display: flex;
		flex: 0 1 auto;
		gap: var(--space-3);
		margin: 0;
		color: var(--color-text-secondary);
		font-size: var(--text-s);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	.place strong {
		/* Keeps the slider from changing its width between «Etappe 9» and «Etappe 10» */
		min-width: 7.75rem;
		color: var(--color-text);
		font-weight: 600;
	}
</style>
