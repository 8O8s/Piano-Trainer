import { describe, expect, it } from 'vitest';
import { barStarts, notesForStage, sectionOf } from './music.js';
import {
	formatTime,
	nextPortion,
	nextStart,
	notesBetween,
	previousStart,
	splitNotes,
	stageIndexAt,
	stageStarts,
	windowLength
} from './playback.js';

/** @param {number} time @param {number} bar @param {number} [duration] */
const note = (time, bar, duration = 0.4) => ({
	midi: 60,
	time,
	duration,
	velocity: 0.8,
	track: 0,
	bar
});

/** 12 bars of 2 seconds with a note every half second, three stages of 4 bars */
const notes = Array.from({ length: 48 }, (_, i) => note(i * 0.5, Math.floor(i / 4) + 1));
const stages = [1, 2, 3].map((number) => ({
	number,
	startBar: number * 4 - 3,
	endBar: number * 4,
	status: 'offen'
}));
const starts = stageStarts(stages, notes, barStarts(notes));

describe('sections', () => {
	it('contains every note of the whole song and starts at 0', () => {
		const late = notes.map((n) => ({ ...n, time: n.time + 3 }));
		const whole = sectionOf(late);
		expect(whole.start).toBe(3);
		expect(whole.notes).toHaveLength(48);
		expect(whole.notes[0].time).toBe(0);
		expect(whole.duration).toBeCloseTo(23.9);
	});

	it('contains only the bars of a stage', () => {
		const stage = notesForStage(notes, stages[1]);
		expect(stage.start).toBe(8);
		expect(stage.notes).toHaveLength(16);
		expect(stage.duration).toBeCloseTo(7.9);
	});

	it('works without notes', () => {
		expect(sectionOf([])).toEqual({ notes: [], duration: 0, start: 0 });
	});

	it('works with very long songs', () => {
		const many = Array.from({ length: 200_000 }, (_, i) => note(i / 100, 1));
		expect(sectionOf(many).duration).toBeCloseTo(2000.39);
	});
});

describe('stageStarts', () => {
	it('begins every stage at its first bar', () => {
		expect(starts).toEqual([
			{ number: 1, time: 0 },
			{ number: 2, time: 8 },
			{ number: 3, time: 16 }
		]);
	});

	it('counts from the first note of the song', () => {
		// The song begins with a rest of one bar
		const later = notes.slice(4);
		expect(stageStarts(stages, later, barStarts(later)).map((s) => s.time)).toEqual([0, 6, 14]);
	});

	it('keeps the bar as beginning if a stage begins with a rest', () => {
		const rest = notes.filter((n) => n.bar !== 5);
		expect(stageStarts(stages, rest, barStarts(rest))[1].time).toBe(8);
	});

	it('includes a first note that is slightly early because of rounding', () => {
		const early = notes.map((n) => (n.time === 8 ? { ...n, time: 7.999 } : n));
		const [, second] = stageStarts(stages, early, [
			{ bar: 1, time: 0 },
			{ bar: 5, time: 8 }
		]);
		expect(second.time).toBe(7.999);
	});
});

describe('moving between stages', () => {
	it('finds the stage at a position', () => {
		expect([0, 7.99, 8, 15.9, 16, 99].map((p) => stageIndexAt(starts, p))).toEqual([
			0, 0, 1, 1, 2, 2
		]);
		expect(stageIndexAt([], 5)).toBe(0);
	});

	it('goes back to the beginning of the stage first, then to the one before', () => {
		expect(previousStart(starts, 12)).toBe(8);
		expect(previousStart(starts, 9)).toBe(0);
		expect(previousStart(starts, 16)).toBe(8);
		expect(previousStart(starts, 5)).toBe(0);
		expect(previousStart(starts, 0)).toBe(0);
	});

	it('does not skip very short stages', () => {
		const short = [0, 1, 2, 3].map((time, i) => ({ number: i + 1, time }));
		expect(previousStart(short, 3)).toBe(2);
	});

	it('goes forward to the next stage, but not after the last one', () => {
		expect(nextStart(starts, 0)).toBe(8);
		expect(nextStart(starts, 8)).toBe(16);
		expect(nextStart(starts, 16)).toBeNull();
	});
});

describe('windowLength', () => {
	it('is as long as a typical stage', () => {
		expect(windowLength(starts, 24)).toBe(8);
	});

	it('stays between 4 and 12 seconds', () => {
		const every = (/** @type {number} */ s) => [0, 1, 2].map((i) => ({ number: i + 1, time: i * s }));
		expect(windowLength(every(1), 3)).toBe(4);
		expect(windowLength(every(30), 90)).toBe(12);
		expect(windowLength([], 0)).toBe(4);
	});
});

describe('notesBetween', () => {
	it('finds every note that reaches into the range', () => {
		const long = note(1, 1, 5);
		const list = [long, note(2, 1), note(4, 1), note(6, 1)];
		expect(notesBetween(list, 3, 5)).toEqual([long, list[2]]);
		expect(notesBetween(list, 6, 7)).toEqual([list[3]]);
	});
});

describe('splitNotes', () => {
	it('contains every note exactly once, in parts of equal length', () => {
		const parts = splitNotes(notes, 7);
		expect(parts.map((p) => p.start)).toEqual([0, 7, 14, 21]);
		expect(parts.flatMap((p) => p.notes)).toEqual(notes);
	});

	it('keeps a long note in the part in which it begins', () => {
		const long = note(1, 1, 9);
		const [first, second] = splitNotes([long, note(5, 1)], 4);
		expect(first).toEqual({ start: 0, end: 10, notes: [long] });
		expect(second.start).toBe(4);
	});

	it('leaves out parts in which no note begins', () => {
		expect(splitNotes([note(0, 1), note(9, 3)], 4).map((p) => p.start)).toEqual([0, 8]);
	});
});

describe('nextPortion', () => {
	it('contains every note exactly once in all portions together', () => {
		const planned = [];
		let next = 0;
		// Every half second the next 3 seconds, like on the practice page
		for (let heard = 0; heard < 30; heard += 0.5) {
			const portion = nextPortion(notes, next, heard, heard + 3);
			planned.push(...portion.due);
			next = portion.next;
		}
		expect(planned).toEqual(notes);
	});

	it('plans only a few seconds at the start', () => {
		expect(nextPortion(notes, 0, 0, 3).due).toHaveLength(6);
	});

	it('keeps held notes and leaves out ended ones when starting in the middle', () => {
		const held = note(0, 1, 20);
		const { due } = nextPortion([held, ...notes], 0, 10.45, 11.1);
		expect(due.map((n) => n.time)).toEqual([0, 10.5, 11]);
	});

	it('leaves out notes that are over after a long delay', () => {
		expect(nextPortion(notes, 6, 9.45, 10.1)).toEqual({ due: [notes[19], notes[20]], next: 21 });
	});
});

describe('formatTime', () => {
	it('shows minutes and seconds', () => {
		const times = [0, 9.99, 65.4, 178.6, 600].map(formatTime);
		expect(times).toEqual(['0:00', '0:09', '1:05', '2:58', '10:00']);
	});
});
