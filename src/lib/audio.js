// Simple piano-like synth on the Web Audio API (browser only, no dependencies)

/** @type {AudioContext | undefined} */
let context;
/** @type {GainNode | undefined} */
let master;
/** @type {Set<OscillatorNode>} */
const scheduled = new Set();

/**
 * Returns the shared AudioContext. Must first be called from a user gesture
 * (click/tap), otherwise browsers such as Safari on iPad keep it muted.
 */
export function getAudioContext() {
	if (!context) {
		context = new AudioContext();
		master = context.createGain();
		master.connect(context.destination);
	}
	if (context.state === 'suspended') {
		context.resume();
	}
	return context;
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
 * Schedules one note. A triangle and a quieter sine an octave higher with a fast
 * attack and exponential decay give a soft, piano-like tone.
 * @param {number} midi
 * @param {number} when AudioContext time in seconds
 * @param {number} duration seconds
 * @param {number} velocity 0..1
 * @param {number} level Extra loudness factor 0..1, e.g. for a quiet accompanying hand
 */
export function playNote(midi, when, duration, velocity = 0.8, level = 1) {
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
		scheduled.add(osc);
		osc.onended = () => scheduled.delete(osc);
	}
}

/** Stops all scheduled and sounding notes immediately. */
export function stopAll() {
	for (const osc of scheduled) {
		try {
			osc.stop();
		} catch {
			// Already stopped
		}
	}
	scheduled.clear();
}
