import { COVER_MAX_BYTES, COVER_TYPE_MESSAGE } from '#lib/cover.js';

export const MAX_TEXT_LENGTH = 200;

/**
 * @typedef {{ title: string, composer: string, source: string, license: string }} SongFields
 * @typedef {Partial<Record<keyof SongFields, string>>} SongFieldErrors
 */

/**
 * Reads and validates the editable song fields from a form submission.
 * Error messages are German because they are shown to the user.
 * @param {FormData} formData
 * @returns {{ values: SongFields, errors: SongFieldErrors }}
 */
export function validateSongFields(formData) {
	/** @param {string} name */
	const read = (name) => String(formData.get(name) ?? '').trim();

	const values = {
		title: read('title'),
		composer: read('composer'),
		source: read('source'),
		license: read('license')
	};

	/** @type {SongFieldErrors} */
	const errors = {};

	if (!values.title) {
		errors.title = 'Bitte gib einen Titel ein.';
	} else if (values.title.length > MAX_TEXT_LENGTH) {
		errors.title = `Der Titel darf höchstens ${MAX_TEXT_LENGTH} Zeichen lang sein.`;
	}

	if (values.composer.length > MAX_TEXT_LENGTH) {
		errors.composer = `Höchstens ${MAX_TEXT_LENGTH} Zeichen.`;
	}

	if (values.license.length > MAX_TEXT_LENGTH) {
		errors.license = `Höchstens ${MAX_TEXT_LENGTH} Zeichen.`;
	}

	if (values.source && !isHttpUrl(values.source)) {
		errors.source = 'Bitte gib eine gültige URL ein (https://…).';
	}

	return { values, errors };
}

/** @param {string} value */
function isHttpUrl(value) {
	try {
		const url = new URL(value);
		return url.protocol === 'https:' || url.protocol === 'http:';
	} catch {
		return false;
	}
}

/**
 * Reads the cover change from a form submission: `cover` is a new image, null to remove the
 * stored one or undefined to keep it. The type is taken from the content, not from the file name.
 * @param {FormData} formData
 * @returns {Promise<{ cover?: { type: string, data: Uint8Array } | null, error?: string }>}
 */
export async function readCover(formData) {
	const file = formData.get('cover');
	if (!(file instanceof File) || file.size === 0) {
		return { cover: formData.has('removeCover') ? null : undefined };
	}
	if (file.size > COVER_MAX_BYTES) {
		return { error: 'Das Bild ist zu gross (höchstens 500 KB).' };
	}
	const data = new Uint8Array(await file.arrayBuffer());
	const type = imageType(data);
	return type ? { cover: { type, data } } : { error: COVER_TYPE_MESSAGE };
}

/**
 * Detects the image type from the first bytes.
 * @param {Uint8Array} data
 */
function imageType(data) {
	const ascii = (/** @type {number} */ from, /** @type {number} */ to) =>
		String.fromCharCode(...data.subarray(from, to));
	if (data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return 'image/jpeg';
	if (data[0] === 0x89 && ascii(1, 8) === 'PNG\r\n\x1a\n') return 'image/png';
	if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'image/webp';
	return null;
}
