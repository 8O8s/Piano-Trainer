<script>
	import { keyLayout } from '#lib/music.js';
	import { splitNotes } from '#lib/playback.js';

	/**
	 * @typedef {import('#lib/music.js').HandNote} HandNote
	 * @typedef {Object} Props
	 * @property {HandNote[]} notes Notes of the stage or song, times relative to its start
	 * @property {number} duration Its length in seconds
	 * @property {number} [span] For long songs: shows only this many seconds. The line then stands
	 *   still and the bars move, instead of the other way round.
	 * @property {number} from Lowest MIDI note (same as the keyboard)
	 * @property {number} to Highest MIDI note (same as the keyboard)
	 * @property {number} [position] Playback position in seconds
	 * @property {'both' | 'right' | 'left'} [hand] Hand being practised; the other one is shown pale
	 * @property {string} [label] Accessible description
	 */

	/** @type {Props} */
	let {
		notes,
		duration,
		span,
		from,
		to,
		position = 0,
		hand = 'both',
		label = 'Piano-Roll'
	} = $props();

	// Time runs from the bottom (start, next to the keyboard) to the top (end)
	const HEIGHT = 1000;
	const layout = $derived(keyLayout(from, to));
	const keyByMidi = $derived(new Map(layout.keys.map((k) => [k.midi, k])));
	const shownSeconds = $derived(span ?? duration);
	const scale = $derived(shownSeconds > 0 ? HEIGHT / shownSeconds : 0);

	const FIXED_LINE = 0.15; // height of the line that stands still; played bars leave below it
	/** Height of the line, from 0 (bottom) to 1 (top) */
	const lineHeight = $derived(span ? FIXED_LINE : duration > 0 ? position / duration : 0);

	// A long song is drawn in parts. While it plays, the browser only moves the visible parts and
	// does not have to draw them again. That keeps the movement smooth, however long the song is.
	const parts = $derived(span ? splitNotes(notes, span) : [{ start: 0, end: duration, notes }]);
	const second = $derived(Math.floor(position)); // so the parts are not looked up for every picture
	const drawnParts = $derived(
		span
			? parts.filter(
					({ start, end }) => start < second + 1 + span && end > second - span * FIXED_LINE
				)
			: parts
	);

	/** @param {number} partStart */
	const shift = (partStart) =>
		span ? `translateY(${((position - partStart) / span - FIXED_LINE) * 100}%)` : undefined;

	// The drawing is stretched, so the corner radius is converted for each direction
	const CORNER = 4; // px
	let frameWidth = $state(0);
	let frameHeight = $state(0);
	const cornerX = $derived(frameWidth > 0 ? (CORNER * layout.whiteCount) / frameWidth : 0);
	const cornerY = $derived(frameHeight > 0 ? (CORNER * HEIGHT) / frameHeight : 0);
</script>

<div class="roll-frame" bind:clientWidth={frameWidth} bind:clientHeight={frameHeight}>
	<!-- One picture for screen readers, although it is drawn in several parts -->
	<div class="roll" role="img" aria-label={label}>
		<svg
			viewBox="0 0 {layout.whiteCount} {HEIGHT}"
			preserveAspectRatio="none"
			aria-hidden="true"
		>
			<!-- Lanes of the black keys, so columns are easy to follow -->
			{#each layout.keys.filter((k) => k.black) as key (key.midi)}
				<rect class="lane" x={key.x} y="0" width={key.width} height={HEIGHT} />
			{/each}
			{#each layout.keys.filter((k) => !k.black && k.midi % 12 === 0) as key (key.midi)}
				<line class="octave" x1={key.x} x2={key.x} y1="0" y2={HEIGHT} />
			{/each}
		</svg>

		{#each drawnParts as part (part)}
			<svg
				class="part"
				class:moving={span}
				viewBox="0 0 {layout.whiteCount} {HEIGHT}"
				preserveAspectRatio="none"
				aria-hidden="true"
				style:transform={shift(part.start)}
			>
				{#each part.notes as note (note)}
					{@const key = keyByMidi.get(note.midi)}
					{#if key}
						{@const start = HEIGHT - (note.time - part.start) * scale}
						{@const end = start - note.duration * scale}
						{@const played = note.time + note.duration <= position}
						{@const sounding = note.time <= position && position < note.time + note.duration}
						<rect
							class="note {note.hand}"
							class:pale={hand !== 'both' && note.hand !== hand}
							class:played
							class:sounding
							x={key.x + 0.06}
							y={end}
							width={key.width - 0.12}
							height={Math.max(start - end, 4)}
							rx={cornerX}
							ry={cornerY}
						/>
						{#if note.hand === 'left'}
							<!-- Tells the hands apart without colour -->
							<line
								class="left-mark"
								class:pale={hand !== 'both' && note.hand !== hand}
								class:played
								x1={key.x + key.width / 2}
								x2={key.x + key.width / 2}
								y1={end}
								y2={start}
							/>
						{/if}
					{/if}
				{/each}
			</svg>
		{/each}

		{#if position > 0 || span}
			<div class="playhead" style:bottom="{lineHeight * 100}%"></div>
		{/if}
	</div>
	{#if position > 0 || span}
		<span class="playhead-dot" style:bottom="{lineHeight * 100}%"></span>
		<span class="playhead-dot end" style:bottom="{lineHeight * 100}%"></span>
	{/if}
</div>

<style>
	/* Same side margin as the keyboard, so every bar stays above its key */
	.roll-frame {
		position: relative;
		padding: 0 var(--instrument-inset);
		background: var(--roll-bg);
	}

	.roll {
		position: relative;
		height: var(--roll-height, clamp(220px, 38vh, 420px));
		overflow: hidden;
	}

	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}

	/* Long notes reach into the next part */
	.part {
		overflow: visible;
	}

	.moving {
		will-change: transform;
	}

	.lane {
		fill: var(--roll-lane);
	}

	.octave {
		stroke: var(--roll-line);
		stroke-width: 1;
		vector-effect: non-scaling-stroke;
	}

	.right {
		fill: var(--hand-right);
		--bright: var(--hand-right-bright);
	}

	.left {
		fill: var(--hand-left);
		--bright: var(--hand-left-bright);
	}

	.left-mark {
		stroke: var(--hand-left-mark);
		stroke-width: 2;
		vector-effect: non-scaling-stroke;
	}

	.played {
		opacity: 0.35;
	}

	.sounding {
		fill: var(--bright);
		stroke: var(--roll-sounding-line);
		stroke-width: 2;
		vector-effect: non-scaling-stroke;
	}

	.pale {
		opacity: 0.25;
	}

	.pale.played {
		opacity: 0.12;
	}

	.playhead {
		position: absolute;
		inset-inline: 0;
		height: 2px;
		background: var(--color-playhead);
		transform: translateY(50%);
	}

	/* Round grip at both ends of the position line; outside the stretched SVG, so it stays round */
	.playhead-dot {
		position: absolute;
		left: 0;
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: var(--color-playhead);
		transform: translateY(50%);
		pointer-events: none;
	}

	.playhead-dot.end {
		left: auto;
		right: 0;
	}
</style>
