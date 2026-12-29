// Logic of the wait mode: the song waits until all requested keys were played (pure functions)

/** Notes starting within this time (seconds) form one chord. */
const CHORD_WINDOW = 0.05;

/**
 * @typedef {{ time: number, keys: number[] }} Chord Keys to play together, ascending MIDI numbers
 *
 * @typedef {Object} WaitState
 * @property {number} index Current chord; equals the number of chords when finished
 * @property {number[]} hits Keys of the current chord that were already played
 * @property {number} mistakes Wrong keys played at the current chord
 * @property {number} firstTry Notes of the completed chords that were right at the first try
 */

/**
 * Groups the notes of the practised hand into chords in playing order.
 * @param {import('#lib/music.js').HandNote[]} notes
 * @param {'both' | 'right' | 'left'} hand
 * @returns {Chord[]}
 */
export function chordsFor(notes, hand) {
	const played = notes
		.filter((note) => hand === 'both' || note.hand === hand)
		.sort((a, b) => a.time - b.time);

	/** @type {Chord[]} */
	const chords = [];
	for (const { time, midi } of played) {
		const chord = chords.at(-1);
		// The tolerance only absorbs rounding, times are stored in milliseconds
		if (chord && time - chord.time <= CHORD_WINDOW + 1e-6) {
			if (!chord.keys.includes(midi)) chord.keys.push(midi);
		} else {
			chords.push({ time, keys: [midi] });
		}
	}
	for (const chord of chords) chord.keys.sort((a, b) => a - b);
	return chords;
}

/**
 * Where to start when practising from a certain place in the song; at the beginning if no
 * chord follows.
 * @param {Chord[]} chords
 * @param {number} time
 */
export function firstChordFrom(chords, time) {
	return Math.max(
		0,
		chords.findIndex((chord) => chord.time >= time - CHORD_WINDOW)
	);
}

/**
 * @param {number} [index] Chord to start with
 * @returns {WaitState}
 */
export function startState(index = 0) {
	return { index, hits: [], mistakes: 0, firstTry: 0 };
}

/**
 * Evaluates one played key. The keys of a chord may be played one after another.
 * @param {Chord[]} chords
 * @param {WaitState} state
 * @param {number} midi
 * @returns {{ state: WaitState, correct: boolean }}
 */
export function pressKey(chords, state, midi) {
	const chord = chords[state.index];
	if (!chord) return { state, correct: false };

	if (!chord.keys.includes(midi)) {
		return { state: { ...state, mistakes: state.mistakes + 1 }, correct: false };
	}
	if (state.hits.includes(midi)) return { state, correct: true };

	const hits = [...state.hits, midi];
	if (hits.length < chord.keys.length) return { state: { ...state, hits }, correct: true };

	// Every wrong key costs one note of its chord
	const right = Math.max(0, chord.keys.length - state.mistakes);
	return {
		state: { index: state.index + 1, hits: [], mistakes: 0, firstTry: state.firstTry + right },
		correct: true
	};
}

/** @param {Chord[]} chords */
export function noteCount(chords) {
	return chords.reduce((sum, chord) => sum + chord.keys.length, 0);
}
