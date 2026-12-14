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
