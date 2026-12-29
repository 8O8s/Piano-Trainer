// Helpers for playing and showing long songs (pure functions). The whole song must not cost more
// than a stage: only the next seconds of sound are planned, only the visible notes are drawn.

/**
 * @typedef {import('#lib/music.js').Note} Note
 * @typedef {import('#lib/music.js').Stage} Stage
 * @typedef {{ number: number, time: number }} StageStart Beginning of a stage in the whole song
 */

/** Seconds of the whole song that the piano roll shows at once. */
const MIN_WINDOW = 4;
const MAX_WINDOW = 12;

/** Within these seconds after its beginning, «Vorherige Etappe» leaves the current stage. */
const JUST_BEGUN = 2;

/**
 * Beginning of every stage in seconds after the first note of the song.
 * @param {Stage[]} stages
 * @param {Note[]} notes All notes of the song, sorted by time
 * @param {{ bar: number, time: number }[]} bars Start of every bar, see `barStarts()`
 * @returns {StageStart[]}
 */
export function stageStarts(stages, notes, bars) {
	const songStart = notes[0]?.time ?? 0;
	return stages.map(({ number, startBar, endBar }) => {
		const bar = bars.find((b) => b.bar === startBar) ?? bars.at(-1);
		// A bar start is calculated, so its first note can be a moment earlier. It must not be left out.
		const note = notes.find((n) => n.bar >= startBar && n.bar <= endBar);
		const time = Math.min(bar?.time ?? 0, note?.time ?? Infinity);
		return { number, time: Math.max(0, time - songStart) };
	});
}

/**
 * Index of the stage at a position.
 * @param {StageStart[]} starts
 * @param {number} position
 */
export function stageIndexAt(starts, position) {
	return Math.max(
		0,
		starts.findLastIndex(({ time }) => time <= position)
	);
}

/**
 * Where «Vorherige Etappe» leads: first to the beginning of the current stage, then further back.
 * @param {StageStart[]} starts
 * @param {number} position
 */
export function previousStart(starts, position) {
	const index = stageIndexAt(starts, position);
	const justBegun = position - (starts[index]?.time ?? 0) < JUST_BEGUN;
	return starts[justBegun ? index - 1 : index]?.time ?? 0;
}

/**
 * Where «Nächste Etappe» leads, null in the last stage.
 * @param {StageStart[]} starts
 * @param {number} position
 */
export function nextStart(starts, position) {
	return starts.find(({ time }) => time > position)?.time ?? null;
}

/**
 * Seconds the piano roll shows of the whole song: as many as a typical stage has, so that the
 * bars are about as large as there.
 * @param {StageStart[]} starts
 * @param {number} duration Length of the song
 */
export function windowLength(starts, duration) {
	const lengths = starts
		.map(({ time }, i) => (starts[i + 1]?.time ?? duration) - time)
		.sort((a, b) => a - b);
	const typical = lengths[Math.floor(lengths.length / 2)] ?? MIN_WINDOW;
	return Math.min(MAX_WINDOW, Math.max(MIN_WINDOW, typical));
}

/**
 * Notes that sound at some moment between two times.
 * @template {{ time: number, duration: number }} T
 * @param {T[]} notes
 * @param {number} from
 * @param {number} to
 */
export function notesBetween(notes, from, to) {
	return notes.filter((n) => n.time < to && n.time + n.duration > from);
}

/**
 * Splits a song into parts of equal length, so that only the visible ones have to be drawn.
 * Every note belongs to the part in which it begins; `end` is when the last of them has ended.
 * @template {{ time: number, duration: number }} T
 * @param {T[]} notes
 * @param {number} seconds Length of a part
 * @returns {{ start: number, end: number, notes: T[] }[]} Without the parts in which no note begins
 */
export function splitNotes(notes, seconds) {
	/** @type {Map<number, { start: number, end: number, notes: T[] }>} */
	const parts = new Map();
	for (const note of notes) {
		const index = Math.floor(note.time / seconds);
		const part = parts.get(index) ?? { start: index * seconds, end: 0, notes: [] };
		part.notes.push(note);
		part.end = Math.max(part.end, note.time + note.duration);
		parts.set(index, part);
	}
	return [...parts.values()];
}

/**
 * The next portion of notes whose sound has to be planned.
 * @template {{ time: number, duration: number }} T
 * @param {T[]} notes Sorted by time
 * @param {number} next Index of the first note that was not in an earlier portion
 * @param {number} from Notes that end before are left out
 * @param {number} until Notes that begin later follow in the next portion
 * @returns {{ due: T[], next: number }}
 */
export function nextPortion(notes, next, from, until) {
	const due = [];
	while (next < notes.length && notes[next].time < until) {
		const note = notes[next++];
		if (note.time + note.duration > from) due.push(note);
	}
	return { due, next };
}

/**
 * Minutes and seconds, e.g. 65.4 -> "1:05".
 * @param {number} seconds
 */
export function formatTime(seconds) {
	const whole = Math.floor(seconds);
	return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}
