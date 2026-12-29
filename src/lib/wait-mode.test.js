import { describe, expect, it } from 'vitest';
import { readMessage } from './midi-input.js';
import { chordsFor, firstChordFrom, noteCount, pressKey, startState } from './wait-mode.js';

/** @returns {import('./music.js').HandNote} */
const note = (/** @type {number} */ midi, /** @type {number} */ time, hand = 'right') =>
	/** @type {any} */ ({ midi, time, duration: 0.4, velocity: 0.8, track: 0, bar: 1, hand });

/** Plays several keys and returns the last result. */
function play(/** @type {import('./wait-mode.js').Chord[]} */ chords, /** @type {number[]} */ keys) {
	let state = startState();
	const results = [];
	for (const key of keys) {
		const result = pressKey(chords, state, key);
		state = result.state;
		results.push(result.correct);
	}
	return { state, results };
}

describe('chordsFor', () => {
	it('groups notes starting within 50 ms and sorts the keys', () => {
		const chords = chordsFor([note(67, 0.05), note(60, 0), note(64, 0.03), note(72, 0.5)], 'both');
		expect(chords).toEqual([
			{ time: 0, keys: [60, 64, 67] },
			{ time: 0.5, keys: [72] }
		]);
	});

	it('measures from the first note, so fast runs do not become one chord', () => {
		const chords = chordsFor([note(60, 0), note(62, 0.04), note(64, 0.08)], 'both');
		expect(chords.map((c) => c.keys)).toEqual([[60, 62], [64]]);
	});

	it('only uses the practised hand', () => {
		const notes = [note(72, 0), note(48, 0, 'left'), note(50, 1, 'left')];
		expect(chordsFor(notes, 'right').map((c) => c.keys)).toEqual([[72]]);
		expect(chordsFor(notes, 'left').map((c) => c.keys)).toEqual([[48], [50]]);
	});

	it('counts a key shared by both hands once', () => {
		expect(chordsFor([note(60, 0), note(60, 0, 'left')], 'both')).toEqual([{ time: 0, keys: [60] }]);
	});

	it('handles stages without notes', () => {
		expect(chordsFor([], 'both')).toEqual([]);
	});
});

describe('pressKey', () => {
	const chords = [
		{ time: 0, keys: [60, 64] },
		{ time: 1, keys: [67] }
	];

	it('waits until all keys of a chord were played, in any order', () => {
		expect(play(chords, [64]).state).toMatchObject({ index: 0, hits: [64] });
		expect(play(chords, [64, 60]).state).toMatchObject({ index: 1, hits: [] });
	});

	it('does not move on with a wrong key', () => {
		const { state, results } = play(chords, [61]);
		expect(results).toEqual([false]);
		expect(state).toMatchObject({ index: 0, mistakes: 1 });
	});

	it('ignores a repeated right key', () => {
		expect(play(chords, [60, 60]).state).toMatchObject({ index: 0, hits: [60], mistakes: 0 });
	});

	it('counts all notes without mistakes', () => {
		expect(play(chords, [60, 64, 67]).state).toMatchObject({ index: 2, firstTry: 3 });
		expect(noteCount(chords)).toBe(3);
	});

	it('takes one note per wrong key, but never more than the chord has', () => {
		expect(play(chords, [61, 60, 64, 67]).state.firstTry).toBe(2);
		expect(play(chords, [60, 64, 1, 2, 3, 67]).state.firstTry).toBe(2);
	});

	it('ignores keys after the end', () => {
		const end = play(chords, [60, 64, 67]).state;
		expect(pressKey(chords, end, 60).state).toBe(end);
	});
});

describe('starting in the middle of a song', () => {
	const chords = chordsFor([note(60, 0), note(62, 1), note(64, 2), note(65, 3)], 'both');

	it('begins with the first chord at or after the position', () => {
		expect([0, 0.5, 1, 2.5].map((time) => firstChordFrom(chords, time))).toEqual([0, 1, 1, 3]);
	});

	it('includes a chord that is a moment earlier because of rounding', () => {
		expect(firstChordFrom(chords, 2.001)).toBe(2);
	});

	it('begins at the beginning if no chord follows', () => {
		expect(firstChordFrom(chords, 3.5)).toBe(0);
	});

	it('only counts the notes from there', () => {
		let state = startState(2);
		for (const key of [64, 1, 65]) state = pressKey(chords, state, key).state;
		expect(state.index).toBe(chords.length);
		expect(state.firstTry).toBe(1);
		expect(noteCount(chords.slice(2))).toBe(2);
	});
});

describe('readMessage', () => {
	it('reads pressed and released keys on every channel', () => {
		expect(readMessage([0x90, 60, 80])).toEqual({ midi: 60, down: true });
		expect(readMessage([0x95, 60, 80])).toEqual({ midi: 60, down: true });
		expect(readMessage([0x80, 60, 64])).toEqual({ midi: 60, down: false });
	});

	it('treats note on with velocity 0 as released', () => {
		expect(readMessage([0x90, 60, 0])).toEqual({ midi: 60, down: false });
	});

	it('ignores pedal, clock and empty messages', () => {
		expect(readMessage([0xb0, 64, 127])).toBeNull();
		expect(readMessage([0xf8])).toBeNull();
		expect(readMessage(null)).toBeNull();
	});
});
