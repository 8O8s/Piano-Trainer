// @tonejs/midi is CommonJS; named ESM imports are not detected by Node
import tonejsMidi from '@tonejs/midi';

const { Midi } = tonejsMidi;

export const BARS_PER_STAGE = 4;

/** Error whose message is safe to show to the user. */
export class MidiImportError extends Error {}

/**
 * @typedef {{ midi: number, time: number, duration: number, velocity: number, track: number, bar: number }} Note
 * @typedef {{ number: number, startBar: number, endBar: number, status: 'offen' }} Stage
 */

/**
 * Derives a readable title from a file name, e.g. "gymnopedie_no-1.mid" -> "gymnopedie no 1".
 * @param {string} filename
 */
export function titleFromFilename(filename) {
	const title = filename
		.replace(/\.midi?$/i, '')
		.replace(/[_-]+/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
	return title || 'Unbenannter Song';
}

/**
 * Splits bars 1..barCount into stages of BARS_PER_STAGE bars; the last stage may be shorter.
 * @param {number} barCount
 * @returns {Stage[]}
 */
export function createStages(barCount) {
	/** @type {Stage[]} */
	const stages = [];
	for (let startBar = 1; startBar <= barCount; startBar += BARS_PER_STAGE) {
		stages.push({
			number: stages.length + 1,
			startBar,
			endBar: Math.min(startBar + BARS_PER_STAGE - 1, barCount),
			status: 'offen'
		});
	}
	return stages;
}

/**
 * Parses a MIDI file into the data stored for a song.
 * Throws MidiImportError with a user-facing German message if the file is unusable.
 * @param {ArrayBuffer} buffer
 * @param {string} filename
 */
export function parseMidi(buffer, filename) {
	let midi;
	try {
		midi = new Midi(buffer);
	} catch {
		throw new MidiImportError(
			'Die Datei konnte nicht gelesen werden. Ist es eine gültige MIDI-Datei?'
		);
	}

	const { header } = midi;
	// Small epsilon so a note exactly on a bar line is not pushed into the previous bar by rounding
	/** @param {number} ticks */
	const barAt = (ticks) => Math.floor(header.ticksToMeasures(ticks) + 1e-6) + 1;

	/** @type {Note[]} */
	const notes = [];
	let lastTick = 0;

	midi.tracks.forEach((track, trackIndex) => {
		for (const note of track.notes) {
			notes.push({
				midi: note.midi,
				time: round(note.time),
				duration: round(note.duration),
				velocity: round(note.velocity),
				track: trackIndex,
				bar: barAt(note.ticks)
			});
			lastTick = Math.max(lastTick, note.ticks + note.durationTicks);
		}
	});

	if (notes.length === 0) {
		throw new MidiImportError('Die Datei enthält keine Noten.');
	}

	notes.sort((a, b) => a.time - b.time || a.midi - b.midi);

	// The last bar is the one containing the end of the last note (end exactly on a bar line belongs to the bar before)
	const barCount = Math.max(1, Math.ceil(header.ticksToMeasures(lastTick) - 1e-6));

	return {
		title: titleFromFilename(filename),
		ppq: header.ppq,
		durationSeconds: round(midi.duration),
		barCount,
		notes,
		stages: createStages(barCount)
	};
}

/** @param {number} value */
function round(value) {
	return Math.round(value * 1000) / 1000;
}
