// Loads the recorded piano (browser only). Source and licence: static/samples/piano/LICENSE.txt

const FIRST = 21; // A0
const LAST = 108; // C8
/** Every third semitone is recorded. */
const STEP = 3;
const NAMES = ['C', 'Ds', 'Fs', 'A'];

/** Longer recordings are shortened: 30 full stereo recordings would need about 150 MB of memory. */
const MAX_SECONDS = 10;
const FADE_SECONDS = 1;
const SAMPLE_RATE = 44100;
const PARALLEL_DOWNLOADS = 4;
const TIMEOUT_MS = 20000;

/** @typedef {{ buffer: AudioBuffer, gain: number }} Sample `gain` evens out the recorded loudness */

/**
 * Recorded note closest to a MIDI number.
 * @param {number} midi
 */
export function nearestSample(midi) {
	const clamped = Math.min(LAST, Math.max(FIRST, midi));
	return FIRST + Math.round((clamped - FIRST) / STEP) * STEP;
}

/** @param {number} midi */
function fileName(midi) {
	return `${NAMES[(midi % 12) / 3]}${Math.floor(midi / 12) - 1}.mp3`;
}

/**
 * Loads all recordings needed for a key range. Rejects if one of them is not available.
 * @param {number} from
 * @param {number} to
 * @param {Map<number, Sample>} loaded Already loaded samples; new ones are added
 */
export async function loadSamples(from, to, loaded) {
	const missing = [];
	for (let midi = nearestSample(from); midi <= nearestSample(to); midi += STEP) {
		if (!loaded.has(midi)) missing.push(midi);
	}
	if (missing.length === 0) return;

	// Decoding offline works before the first tap, unlike with a normal AudioContext
	const decoder = new OfflineAudioContext(1, 1, SAMPLE_RATE);
	const signal = AbortSignal.timeout(TIMEOUT_MS);
	async function worker() {
		for (let midi = missing.shift(); midi !== undefined; midi = missing.shift()) {
			const response = await fetch(`/samples/piano/${fileName(midi)}`, { signal });
			if (!response.ok) throw new Error(`Sample ${midi}: HTTP ${response.status}`);
			const decoded = await decoder.decodeAudioData(await response.arrayBuffer());
			loaded.set(midi, prepare(decoded, midi));
		}
	}
	await Promise.all(Array.from({ length: PARALLEL_DOWNLOADS }, worker));
}

/**
 * Mixes to mono, removes the silence before the attack and shortens the recording.
 * @param {AudioBuffer} source
 * @param {number} midi
 * @returns {Sample}
 */
function prepare(source, midi) {
	const mono = new Float32Array(source.length);
	for (let c = 0; c < source.numberOfChannels; c++) {
		const channel = source.getChannelData(c);
		for (let i = 0; i < mono.length; i++) mono[i] += channel[i] / source.numberOfChannels;
	}

	let peak = 0;
	for (const value of mono) peak = Math.max(peak, Math.abs(value));
	let start = 0;
	while (start < mono.length && Math.abs(mono[start]) < peak * 0.02) start++;

	const { sampleRate } = source;
	const data = mono.slice(start, start + MAX_SECONDS * sampleRate);
	const fade = Math.min(data.length, FADE_SECONDS * sampleRate);
	for (let i = 0; i < fade; i++) data[data.length - 1 - i] *= i / fade;

	const buffer = new AudioBuffer({ length: data.length, sampleRate });
	buffer.copyToChannel(data, 0);

	// Loudness of the first half second, compared with a smooth curve from low to high notes
	const window = data.subarray(0, sampleRate / 2);
	const rms = Math.sqrt(window.reduce((sum, value) => sum + value * value, 0) / window.length);
	const target = 0.12 * (0.02 / 0.12) ** ((midi - FIRST) / (LAST - FIRST));
	return { buffer, gain: rms > 0 ? target / rms : 1 };
}
