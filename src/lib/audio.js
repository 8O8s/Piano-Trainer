// Piano sound on the Web Audio API (browser only, no dependencies): recorded samples,
// or a simple synth as long as they are not loaded
import { loadSamples, nearestSample } from '#lib/piano-samples.js';

/** @type {AudioContext | undefined} */
let context;
/** @type {GainNode | undefined} */
let master;
/** Limits loud chords of recorded notes, which would otherwise be distorted.
 * @type {DynamicsCompressorNode | undefined} */
let limiter;
/** All scheduled and sounding sources with the gain node of their note
 * @type {Map<AudioScheduledSourceNode, GainNode>} */
const scheduled = new Map();
/** @type {Map<number, import('#lib/piano-samples.js').Sample>} */
const samples = new Map();

const SAMPLE_LEVEL = 1.6; // about as loud as the synth
const RELEASE = 0.1; // seconds

/**
 * Returns the shared AudioContext. Must first be called from a user gesture
 * (click/tap), otherwise browsers such as Safari on iPad keep it muted.
 */
export function getAudioContext() {
	if (!context) {
		context = new AudioContext();
		master = context.createGain();
		master.connect(context.destination);
		limiter = new DynamicsCompressorNode(context, {
			threshold: -8,
			knee: 6,
			ratio: 12,
			attack: 0.003,
			release: 0.15
		});
		limiter.connect(master);
	}
	// Safari on iPad also knows «interrupted», e.g. after a call
	if (context.state !== 'running') {
		context.resume().catch(() => {}); // not allowed yet, the next click tries again
	}
	return context;
}

/** Clock of the sound in seconds. It stands still until the sound has started and while it is interrupted. */
export function audioTime() {
	return context?.currentTime ?? 0;
}

/** @param {number} volume 0..1 */
export function setVolume(volume) {
	if (master && context) {
		master.gain.setTargetAtTime(volume, context.currentTime, 0.02);
	}
}

/** @param {number} midi */
function frequency(midi) {
	return 440 * 2 ** ((midi - 69) / 12);
}

/**
 * Loads the recorded piano for a key range. Until then, and if it fails, the synth is used.
 * Can be called before the first user gesture.
 * @param {number} from
 * @param {number} to
 */
export function loadPiano(from, to) {
	return loadSamples(from, to, samples);
}

/**
 * Schedules one note.
 * @param {number} midi
 * @param {number} when AudioContext time in seconds
 * @param {number} duration seconds
 * @param {number} velocity 0..1
 * @param {number} level Extra loudness factor 0..1, e.g. for a quiet accompanying hand
 */
export function playNote(midi, when, duration, velocity = 0.8, level = 1) {
	const recorded = nearestSample(midi);
	const sample = samples.get(recorded);
	if (sample) playSample(sample, midi - recorded, when, duration, velocity, level);
	else playSynth(midi, when, duration, velocity, level);
}

/**
 * @param {import('#lib/piano-samples.js').Sample} sample
 * @param {number} semitones Distance from the recorded note
 * @param {number} when
 * @param {number} duration
 * @param {number} velocity
 * @param {number} level
 */
function playSample(sample, semitones, when, duration, velocity, level) {
	const ctx = getAudioContext();
	if (!limiter) return;

	const end = when + Math.max(0.15, duration);
	const gain = ctx.createGain();
	gain.gain.setValueAtTime(SAMPLE_LEVEL * sample.gain * Math.max(0.2, velocity) * level, when);
	gain.gain.setTargetAtTime(0, end, RELEASE);
	gain.connect(limiter);

	const source = ctx.createBufferSource();
	source.buffer = sample.buffer;
	source.playbackRate.value = 2 ** (semitones / 12);
	source.connect(gain);
	source.start(when);
	source.stop(end + RELEASE * 6);
	remember(source, gain);
}

/**
 * @param {AudioScheduledSourceNode} source
 * @param {GainNode} gain
 */
function remember(source, gain) {
	scheduled.set(source, gain);
	source.onended = () => scheduled.delete(source);
}

/**
 * Fallback sound. A triangle and a quieter sine an octave higher with a fast
 * attack and exponential decay give a soft, piano-like tone.
 * @param {number} midi
 * @param {number} when AudioContext time in seconds
 * @param {number} duration seconds
 * @param {number} velocity 0..1
 * @param {number} level
 */
function playSynth(midi, when, duration, velocity, level) {
	const ctx = getAudioContext();
	if (!master) return;

	const peak = 0.25 * Math.max(0.2, velocity) * level;
	const end = when + Math.max(0.15, duration) + 0.3;

	const gain = ctx.createGain();
	gain.gain.setValueAtTime(0.0001, when);
	gain.gain.exponentialRampToValueAtTime(peak, when + 0.01);
	gain.gain.exponentialRampToValueAtTime(peak * 0.4, when + 0.3);
	gain.gain.setTargetAtTime(0.0001, when + Math.max(0.15, duration), 0.08);
	gain.connect(master);

	for (const [type, multiple, partLevel] of /** @type {const} */ ([
		['triangle', 1, 1],
		['sine', 2, 0.3]
	])) {
		const osc = ctx.createOscillator();
		osc.type = type;
		osc.frequency.value = frequency(midi) * multiple;
		const partGain = ctx.createGain();
		partGain.gain.value = partLevel;
		osc.connect(partGain).connect(gain);
		osc.start(when);
		osc.stop(end);
		remember(osc, gain);
	}
}

/** Stops all scheduled and sounding notes immediately. */
export function stopAll() {
	const now = context?.currentTime ?? 0;
	for (const [source, gain] of scheduled) {
		// A very short fade avoids a click
		const { value } = gain.gain;
		gain.gain.cancelScheduledValues(now);
		gain.gain.setValueAtTime(value, now);
		gain.gain.setTargetAtTime(0, now, 0.01);
		try {
			source.stop(now + 0.05);
		} catch {
			// Already stopped
		}
	}
	scheduled.clear();
}
