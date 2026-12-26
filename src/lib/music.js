// Shared helpers for the practice page (used in the browser and on the server)

const BLACK_PITCH_CLASSES = new Set([1, 3, 6, 8, 10]);
const NOTE_NAMES = ['C', 'Cis', 'D', 'Dis', 'E', 'F', 'Fis', 'G', 'Gis', 'A', 'Ais', 'H'];

/** Width of a black key relative to a white key. */
export const BLACK_KEY_WIDTH = 0.6;

/** @param {number} midi */
export function isBlackKey(midi) {
	return BLACK_PITCH_CLASSES.has(midi % 12);
}

/**
 * German note name with octave, e.g. 60 -> "C4", 61 -> "Cis4".
 * @param {number} midi
 */
export function noteName(midi) {
	return `${NOTE_NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`;
}

/**
 * Keyboard range covering all notes, extended to whole octaves (C..H) and at least two octaves.
 * @param {{ midi: number }[]} notes
 * @returns {{ from: number, to: number }}
 */
export function keyRange(notes) {
	if (notes.length === 0) return { from: 48, to: 71 };

	let min = Infinity;
	let max = -Infinity;
	for (const note of notes) {
		min = Math.min(min, note.midi);
		max = Math.max(max, note.midi);
	}

	let from = Math.floor(min / 12) * 12;
	let to = Math.ceil((max + 1) / 12) * 12 - 1;
	while (to - from + 1 < 24) {
		// Grow alternately downwards and upwards to stay centred
		if ((to - from + 1) % 24 === 12 && from - 12 >= 12) from -= 12;
		else to += 12;
	}
	return { from: Math.max(0, from), to: Math.min(127, to) };
}

/**
 * Horizontal layout of all keys in a range, in units of one white key width.
 * Piano roll and keyboard both use this, so their columns line up exactly.
 * @param {number} from
 * @param {number} to
 * @returns {{ keys: { midi: number, x: number, width: number, black: boolean }[], whiteCount: number }}
 */
export function keyLayout(from, to) {
	const keys = [];
	let whiteIndex = 0;
	for (let midi = from; midi <= to; midi++) {
		if (isBlackKey(midi)) {
			// Centred on the border between the neighbouring white keys
			keys.push({ midi, x: whiteIndex - BLACK_KEY_WIDTH / 2, width: BLACK_KEY_WIDTH, black: true });
		} else {
			keys.push({ midi, x: whiteIndex, width: 1, black: false });
			whiteIndex++;
		}
	}
	return { keys, whiteCount: whiteIndex };
}

/**
 * @typedef {{ midi: number, time: number, duration: number, velocity: number, track: number, bar: number }} Note
 * @typedef {{ number: number, startBar: number, endBar: number, status: string }} Stage
 */

/** Playback speeds offered on the practice page. */
export const TEMPO_OPTIONS = [0.5, 0.75, 1];

/** Choices for the hand to practise. */
export const HAND_OPTIONS = /** @type {const} */ ([
	{ value: 'both', label: 'Beide' },
	{ value: 'right', label: 'Rechts' },
	{ value: 'left', label: 'Links' }
]);

/** Without usable tracks, notes from here upwards count as right hand (C4). */
const HAND_SPLIT = 60;

/**
 * @typedef {'right' | 'left'} Hand
 * @typedef {Note & { hand: Hand }} HandNote
 */

/**
 * Assigns every note of a song to a hand. With exactly two tracks containing notes, the one
 * with the higher average pitch is the right hand. Otherwise notes are split at C4 (`estimated`).
 * @param {Note[]} notes
 * @returns {{ notes: HandNote[], estimated: boolean }}
 */
export function assignHands(notes) {
	/** @type {Map<number, { sum: number, count: number }>} */
	const tracks = new Map();
	for (const note of notes) {
		const entry = tracks.get(note.track) ?? { sum: 0, count: 0 };
		entry.sum += note.midi;
		entry.count++;
		tracks.set(note.track, entry);
	}

	if (tracks.size === 2) {
		const [a, b] = [...tracks].map(([track, { sum, count }]) => ({ track, average: sum / count }));
		const rightTrack = a.average >= b.average ? a.track : b.track;
		return {
			notes: notes.map((n) => ({ ...n, hand: n.track === rightTrack ? 'right' : 'left' })),
			estimated: false
		};
	}

	return {
		notes: notes.map((n) => ({ ...n, hand: n.midi >= HAND_SPLIT ? 'right' : 'left' })),
		estimated: true
	};
}

/**
 * Notes of one stage with times relative to the stage's first note.
 * @template {Note} T
 * @param {T[]} notes
 * @param {Stage} stage
 * @returns {{ notes: T[], duration: number }}
 */
export function notesForStage(notes, stage) {
	const inStage = notes.filter((n) => n.bar >= stage.startBar && n.bar <= stage.endBar);
	if (inStage.length === 0) return { notes: [], duration: 0 };

	const start = Math.min(...inStage.map((n) => n.time));
	const shifted = inStage.map((n) => ({ ...n, time: n.time - start }));
	const duration = Math.max(...shifted.map((n) => n.time + n.duration));
	return { notes: shifted, duration };
}

/** Labels for the stage status values stored in MongoDB. */
export const STATUS_LABELS = /** @type {Record<string, string>} */ ({
	offen: 'offen',
	'am-ueben': 'am Üben',
	'kann-ich': 'kann ich'
});

/** Allowed stage status values, in learning order. */
export const STATUS_VALUES = /** @type {const} */ (['offen', 'am-ueben', 'kann-ich']);

/**
 * Picks the stage to continue with after `number`: the next «offen» stage after it
 * (wrapping around), otherwise the next «am Üben» stage. Returns null if all are «kann ich».
 * @param {{ number: number, status: string }[]} stages
 * @param {number} number
 * @returns {number | null}
 */
export function nextStageAfter(stages, number) {
	const ordered = [
		...stages.filter((s) => s.number > number),
		...stages.filter((s) => s.number <= number)
	];
	for (const status of ['offen', 'am-ueben']) {
		const next = ordered.find((s) => s.status === status);
		if (next) return next.number;
	}
	return null;
}
