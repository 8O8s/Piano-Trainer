<script>
	import { ledgerSteps, staffPosition } from '#lib/music.js';

	/**
	 * Simplified sheet music: pitch and time only, no note values, beams or rests.
	 *
	 * @typedef {import('#lib/music.js').HandNote} HandNote
	 * @typedef {Object} Props
	 * @property {HandNote[]} notes Notes of the stage or song, times relative to its start
	 * @property {number} duration Its length in seconds
	 * @property {{ bar: number, time: number }[]} barLines Bar starts, relative to the same start
	 * @property {number} lastBar Its last bar; the line after it closes the stage or song
	 * @property {boolean} [partial] For long songs: draws only the visible notes
	 * @property {number} [position] Playback position in seconds
	 * @property {boolean} [waiting] Wait mode: marks the notes at the position even at the very start
	 * @property {'both' | 'right' | 'left'} [hand] Hand being practised; the other one is shown pale
	 * @property {string} [label] Accessible description
	 */

	/** @type {Props} */
	let {
		notes,
		duration,
		barLines,
		lastBar,
		partial = false,
		position = 0,
		waiting = false,
		hand = 'both',
		label = 'Notenansicht'
	} = $props();

	// All sizes in pixels; one diatonic step is half the distance between two staff lines
	const STEP = 6;
	const CLEF_WIDTH = 58;
	const START_X = CLEF_WIDTH + 42;
	const END_PADDING = 40;
	const HEAD_WIDTH = 14;
	const BAR_LINE_OFFSET = 24; // left of the first note, so line, sharp and head do not overlap
	const MIN_NOTE_DISTANCE = 34;

	// Diatonic steps (C4 = 28) of the outer staff lines
	const TREBLE = { bottom: 30, top: 38 }; // E4..F5
	const BASS = { bottom: 18, top: 26 }; // G2..A3

	/** Same scale everywhere; dense music gets more room per second. */
	const pixelsPerSecond = $derived.by(() => {
		const times = [...new Set(notes.map((n) => n.time))].sort((a, b) => a - b);
		const gaps = times
			.slice(1)
			.map((time, i) => time - times[i])
			.filter((gap) => gap > 0.03) // slightly spread chords
			.sort((a, b) => a - b);
		const typical = gaps[Math.floor(gaps.length * 0.1)] ?? 1;
		return Math.min(320, Math.max(80, MIN_NOTE_DISTANCE / typical));
	});

	/** @param {number} seconds */
	const x = (seconds) => START_X + seconds * pixelsPerSecond;

	const placed = $derived(notes.map((note) => ({ note, ...staffPosition(note.midi) })));

	/** Vertical layout: each staff gets as much room as its ledger lines need. */
	const layout = $derived.by(() => {
		let highest = TREBLE.top + 4;
		let trebleLow = TREBLE.bottom - 4;
		let bassHigh = BASS.top + 4;
		let lowest = BASS.bottom - 3;
		for (const { note, step } of placed) {
			if (note.hand === 'right') {
				highest = Math.max(highest, step + 4);
				trebleLow = Math.min(trebleLow, step - 2);
			} else {
				bassHigh = Math.max(bassHigh, step + 2);
				lowest = Math.min(lowest, step - 2);
			}
		}
		const bassTop = (highest - trebleLow) * STEP;
		return { highest, bassHigh, bassTop, height: bassTop + (bassHigh - lowest) * STEP };
	});

	/** @param {'right' | 'left'} staff @param {number} step */
	const y = (staff, step) =>
		staff === 'right'
			? (layout.highest - step) * STEP
			: layout.bassTop + (layout.bassHigh - step) * STEP;

	/** Horizontal corrections within chords: neighbouring heads and sharps must not overlap. */
	const heads = $derived.by(() => {
		const sorted = [...placed].sort(
			(a, b) =>
				a.note.hand.localeCompare(b.note.hand) || a.note.time - b.note.time || a.step - b.step
		);
		/** @type {{ hand: string, time: number, step: number, shifted: boolean } | null} */
		let previous = null;
		let sharpStep = -Infinity;
		let sharpColumn = 0;
		return sorted.map(({ note, step, sharp }) => {
			const sameChord = previous?.hand === note.hand && note.time - previous.time < 0.02;
			const shifted =
				sameChord && previous !== null && step - previous.step <= 1 && !previous.shifted;
			if (!sameChord) sharpStep = -Infinity;
			if (sharp) {
				sharpColumn = step - sharpStep < 6 ? (sharpColumn + 1) % 3 : 0;
				sharpStep = step;
			}
			previous = { hand: note.hand, time: note.time, step, shifted };
			const staff = note.hand === 'right' ? TREBLE : BASS;
			return {
				note,
				cx: x(note.time) + (shifted ? HEAD_WIDTH - 1 : 0),
				cy: y(note.hand, step),
				sharpX: sharp ? x(note.time) - 15 - sharpColumn * 9 : null,
				ledgers: ledgerSteps(step, staff.bottom, staff.top).map((s) => y(note.hand, s))
			};
		});
	});

	const width = $derived(
		Math.max(x(duration), ...barLines.map((line) => x(line.time))) + END_PADDING
	);
	const staffLines = $derived([
		...[30, 32, 34, 36, 38].map((step) => y('right', step)),
		...[18, 20, 22, 24, 26].map((step) => y('left', step))
	]);
	const top = $derived(y('right', TREBLE.top));
	const bottom = $derived(y('left', BASS.bottom));

	const PART_WIDTH = 200; // px
	const SHOWN_PARTS = 8; // more than the widest page shows
	const SPARE_PARTS = 2; // on both sides, so that no notes are missing while scrolling
	/** Number of the first visible part. Changes only every 200 px, not with every picture. */
	let firstPart = $state(0);

	/** @param {number} left Horizontal position in px */
	function isDrawn(left) {
		if (!partial) return true;
		const part = left / PART_WIDTH - firstPart;
		return part > -SPARE_PARTS && part < SHOWN_PARTS + SPARE_PARTS;
	}
	const drawnHeads = $derived(heads.filter(({ cx }) => isDrawn(cx)));
	const drawnBarLines = $derived(barLines.filter(({ time }) => isDrawn(x(time))));

	/** @type {HTMLDivElement | undefined} */
	let viewport = $state();

	function updateDrawnPart() {
		if (viewport) firstPart = Math.floor(viewport.scrollLeft / PART_WIDTH);
	}

	// Follow the playhead. While paused the position does not change, so users can scroll freely.
	$effect(() => {
		void notes; // back to the start when another stage is selected
		if (viewport) viewport.scrollLeft = Math.max(0, x(position) - viewport.clientWidth * 0.3);
		updateDrawnPart();
	});
</script>

<div class="sheet">
	<!-- Focusable, so the notes can also be scrolled with the arrow keys -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div
		class="viewport"
		bind:this={viewport}
		onscroll={updateDrawnPart}
		role="group"
		aria-label="Noten, seitlich scrollbar"
		tabindex="0"
	>
		<svg {width} height={layout.height} role="img" aria-label={label}>
			{#each staffLines as lineY (lineY)}
				<line class="staff" x1="0" x2={width} y1={lineY} y2={lineY} />
			{/each}

			{#each drawnBarLines as line (line.bar)}
				{@const lineX = x(line.time) - BAR_LINE_OFFSET}
				<line class="bar" x1={lineX} x2={lineX} y1={top} y2={bottom} />
				{#if line.bar <= lastBar}
					<text class="bar-number" x={lineX + 3} y={top - 6}>{line.bar}</text>
				{/if}
			{/each}

			{#each drawnHeads as { note, cx, cy, sharpX, ledgers } (note)}
				{@const sounding =
					(position > 0 || waiting) && note.time <= position && position < note.time + note.duration}
				<g
					class="note {note.hand}"
					class:pale={hand !== 'both' && note.hand !== hand}
					class:played={note.time + note.duration <= position}
					class:sounding
				>
					{#each ledgers as ledgerY (ledgerY)}
						<line class="ledger" x1={cx - 12} x2={cx + 12} y1={ledgerY} y2={ledgerY} />
					{/each}
					{#if sounding}
						<ellipse class="halo" {cx} {cy} rx="14" ry="12" />
					{/if}
					{#if sharpX !== null}
						<path
							class="sharp"
							transform="translate({sharpX} {cy})"
							d="M-2 -8V9M2.5 -9V8M-5 -1.5L5.5 -4.5M-5 4.5L5.5 1.5"
						/>
					{/if}
					<ellipse class="head" {cx} {cy} rx="7.2" ry="5" transform="rotate(-20 {cx} {cy})" />
				</g>
			{/each}
		</svg>
		<!-- Not part of the wide drawing, which would have to be drawn again for every picture -->
		{#if position > 0}
			<div class="playhead" style:transform="translateX({x(position) - 1}px)"></div>
		{/if}
	</div>

	<!-- Clefs stay in place while the notes scroll behind them -->
	<svg class="clefs" width={CLEF_WIDTH} height={layout.height} aria-hidden="true">
		{#each staffLines as lineY (lineY)}
			<line class="staff" x1="0" x2={CLEF_WIDTH} y1={lineY} y2={lineY} />
		{/each}
		<line class="bar" x1="1" x2="1" y1={top} y2={bottom} />
		<!-- Treble clef, curled around the G4 line -->
		<g class="clef" transform="translate(28 {y('right', 32)})">
			<path
				d="M1 6C-5 5 -6 -5 2 -6C11 -7 14 4 9 9C3 15 -9 13 -12 4C-15 -7 -6 -15 1 -22C8 -29 10 -37 7 -45C5 -50 0 -48 -2 -41C-4 -33 -2 -24 0 -12L4 17C5 25 -1 29 -7 26"
			/>
			<circle cx="-6" cy="22.5" r="3.4" />
		</g>
		<!-- Bass clef, its dots enclose the F3 line -->
		<g class="clef" transform="translate(26 {y('left', 24)})">
			<path d="M-10 0C-10 -13 9 -15 10 0C11 13 0 21 -12 27" />
			<circle cx="-7" cy="0" r="3.8" />
			<circle cx="17" cy="-6" r="2" />
			<circle cx="17" cy="6" r="2" />
		</g>
	</svg>
</div>

<style>
	.sheet {
		position: relative;
		background: var(--sheet-paper);
		overflow: hidden;
	}

	.viewport {
		position: relative;
		overflow-x: auto;
		overflow-y: hidden;
	}

	.viewport:focus-visible {
		outline-color: var(--sheet-accent);
		outline-offset: -3px;
	}

	svg {
		display: block;
	}

	.clefs {
		position: absolute;
		top: 0;
		left: 0;
		background: var(--sheet-paper);
		pointer-events: none;
	}

	.clef path {
		fill: none;
		stroke: var(--sheet-ink);
		stroke-width: 2.6;
		stroke-linecap: round;
	}

	.clef circle {
		fill: var(--sheet-ink);
	}

	.staff {
		stroke: var(--sheet-staff);
	}

	.bar {
		stroke: var(--sheet-ink-soft);
		stroke-width: 1.5;
	}

	.bar-number {
		fill: var(--sheet-ink-soft);
		font-size: 0.8rem;
	}

	.ledger {
		stroke: var(--sheet-ink-soft);
		stroke-width: 1.2;
	}

	.head {
		fill: var(--sheet-ink);
	}

	.sharp {
		fill: none;
		stroke: var(--sheet-ink);
		stroke-width: 1.6;
	}

	/* Sounding notes take the colour of the hand, like the keys on the keyboard */
	.right {
		--hand-color: var(--hand-right-key);
	}

	.left {
		--hand-color: var(--hand-left-key);
	}

	.sounding .head {
		fill: var(--hand-color);
		stroke: var(--sheet-ink);
		stroke-width: 1.5;
	}

	.halo {
		fill: var(--hand-color);
		opacity: 0.35;
	}

	.played {
		opacity: 0.45;
	}

	.pale {
		opacity: 0.25;
	}

	/* Same green as on the piano roll, but dark enough for paper */
	.playhead {
		position: absolute;
		top: 0;
		left: 0;
		width: 2px;
		height: 100%;
		background: var(--sheet-accent);
		will-change: transform;
	}
</style>
