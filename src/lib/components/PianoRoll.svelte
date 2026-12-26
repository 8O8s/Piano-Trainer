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
</script>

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
				rx="0.15"
			/>
		{/if}
	{/each}

	{#if position > 0}
		<line class="playhead" x1="0" x2={layout.whiteCount} y1={playheadY} y2={playheadY} />
	{/if}
</svg>

<style>
	.roll {
		display: block;
		width: 100%;
		height: clamp(220px, 38vh, 420px);
		background: #fbfbf4;
		border: 1px solid #ccc;
		border-bottom: none;
		border-radius: 6px 6px 0 0;
	}

	.lane {
		fill: #efefe6;
	}

	.octave {
		stroke: #d6d6cc;
		stroke-width: 1;
		vector-effect: non-scaling-stroke;
	}

	.note {
		stroke: rgb(0 0 0 / 0.35);
		stroke-width: 1;
		vector-effect: non-scaling-stroke;
	}

	.right {
		fill: var(--hand-right);
	}

	.left {
		fill: var(--hand-left);
	}

	.played {
		opacity: 0.35;
	}

	.sounding {
		stroke: #000;
		stroke-width: 2;
	}

	.pale {
		opacity: 0.25;
	}

	.pale.played {
		opacity: 0.1;
	}

	.playhead {
		stroke: #b00020;
		stroke-width: 2;
		vector-effect: non-scaling-stroke;
	}
</style>
