<script>
	import { keyLayout } from '#lib/music.js';

	/**
	 * @typedef {import('#lib/music.js').HandNote} HandNote
	 * @typedef {Object} Props
	 * @property {HandNote[]} notes Notes of the stage, times relative to the stage start
	 * @property {number} duration Length of the stage in seconds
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
	const scale = $derived(duration > 0 ? HEIGHT / duration : 0);
	const playheadY = $derived(HEIGHT - position * scale);

	/** @param {number} seconds */
	const y = (seconds) => HEIGHT - seconds * scale;

	// The drawing is stretched, so the corner radius is converted for each direction
	const CORNER = 4; // px
	let frameWidth = $state(0);
	let frameHeight = $state(0);
	const cornerX = $derived(frameWidth > 0 ? (CORNER * layout.whiteCount) / frameWidth : 0);
	const cornerY = $derived(frameHeight > 0 ? (CORNER * HEIGHT) / frameHeight : 0);
</script>

<div class="roll-frame" bind:clientWidth={frameWidth} bind:clientHeight={frameHeight}>
	<svg
		class="roll"
		viewBox="0 0 {layout.whiteCount} {HEIGHT}"
		preserveAspectRatio="none"
		role="img"
		aria-label={label}
	>
		<!-- Lanes of the black keys, so columns are easy to follow -->
		{#each layout.keys.filter((k) => k.black) as key (key.midi)}
			<rect class="lane" x={key.x} y="0" width={key.width} height={HEIGHT} />
		{/each}
		{#each layout.keys.filter((k) => !k.black && k.midi % 12 === 0) as key (key.midi)}
			<line class="octave" x1={key.x} x2={key.x} y1="0" y2={HEIGHT} />
		{/each}

		{#each notes as note, i (i)}
			{@const key = keyByMidi.get(note.midi)}
			{#if key}
				{@const played = note.time + note.duration <= position}
				{@const sounding = note.time <= position && position < note.time + note.duration}
				<rect
					class="note {note.hand}"
					class:pale={hand !== 'both' && note.hand !== hand}
					class:played
					class:sounding
					x={key.x + 0.06}
					y={y(note.time + note.duration)}
					width={key.width - 0.12}
					height={Math.max(note.duration * scale, 4)}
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
						y1={y(note.time + note.duration)}
						y2={y(note.time)}
					/>
				{/if}
			{/if}
		{/each}

		{#if position > 0}
			<line class="playhead" x1="0" x2={layout.whiteCount} y1={playheadY} y2={playheadY} />
		{/if}
	</svg>
	{#if position > 0}
		<span class="playhead-dot" style:bottom="{(1 - playheadY / HEIGHT) * 100}%"></span>
		<span class="playhead-dot end" style:bottom="{(1 - playheadY / HEIGHT) * 100}%"></span>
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
		display: block;
		width: 100%;
		height: var(--roll-height, clamp(220px, 38vh, 420px));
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
		stroke: var(--color-playhead);
		stroke-width: 2;
		vector-effect: non-scaling-stroke;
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
