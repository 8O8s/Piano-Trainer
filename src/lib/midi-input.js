// Connection to a real piano with the Web MIDI API (browser only, except readMessage)

/** Error with a German message that can be shown to the user. */
export class MidiInputError extends Error {}

/**
 * Reads a MIDI message; returns null for everything except pressed and released keys.
 * @param {ArrayLike<number> | null} data
 * @returns {{ midi: number, down: boolean } | null}
 */
export function readMessage(data) {
	if (!data || data.length < 3) return null;
	const command = data[0] & 0xf0; // without the channel
	// Many pianos send «note on» with velocity 0 when a key is released
	if (command === 0x90) return { midi: data[1], down: data[2] > 0 };
	if (command === 0x80) return { midi: data[1], down: false };
	return null;
}

/**
 * Asks for permission and listens to all connected pianos, including ones plugged in later.
 * @param {Object} handlers
 * @param {(midi: number, down: boolean) => void} handlers.onkey
 * @param {(names: string[]) => void} handlers.ondevices Called when pianos are plugged in or out
 * @returns {Promise<{ names: string[], close: () => void }>}
 */
export async function connectPiano({ onkey, ondevices }) {
	if (!navigator.requestMIDIAccess) {
		throw new MidiInputError(
			'Dieser Browser kann kein Klavier verbinden. Auf dem iPad und in Safari geht das nicht, ' +
				'am Computer mit Chrome oder Edge schon. Du kannst stattdessen die Klaviatur unten antippen.'
		);
	}

	/** @type {MIDIAccess} */
	let access;
	try {
		access = await navigator.requestMIDIAccess();
	} catch (err) {
		if (err instanceof DOMException && ['NotAllowedError', 'SecurityError'].includes(err.name)) {
			throw new MidiInputError(
				'Der Zugriff auf das Klavier wurde nicht erlaubt. Du kannst ihn in den ' +
					'Website-Einstellungen des Browsers freigeben oder die Klaviatur unten antippen.'
			);
		}
		console.error('Web MIDI failed:', err);
		throw new MidiInputError(
			'Das Klavier konnte nicht verbunden werden. Prüfe das Kabel und versuche es nochmals.'
		);
	}

	/** @param {MIDIMessageEvent} event */
	const onMessage = (event) => {
		const message = readMessage(event.data);
		if (message) onkey(message.midi, message.down);
	};

	/** Attaches to all connected inputs and returns their names. */
	function attach() {
		const inputs = [...access.inputs.values()].filter((input) => input.state === 'connected');
		for (const input of inputs) input.onmidimessage = onMessage;
		return inputs.map((input) => input.name || 'Unbekanntes Klavier');
	}

	let names = attach();
	access.onstatechange = () => {
		const now = attach();
		// Also fires when a port is merely opened
		if (now.join('\n') === names.join('\n')) return;
		names = now;
		ondevices(names);
	};

	return {
		names,
		close() {
			access.onstatechange = null;
			for (const input of access.inputs.values()) input.onmidimessage = null;
		}
	};
}
