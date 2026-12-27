// Prepares images before the upload (browser only)
import {
	COVER_MAX_BYTES,
	COVER_MAX_ORIGINAL_BYTES,
	COVER_MAX_SIDE,
	COVER_TYPES,
	COVER_TYPE_MESSAGE
} from '#lib/cover.js';

/** Error with a German message that can be shown to the user. */
export class ImageError extends Error {}

/**
 * Checks an image file and scales it down to a small JPEG.
 * @param {File} file
 * @returns {Promise<Blob>}
 */
export async function prepareCover(file) {
	if (!COVER_TYPES.includes(file.type)) {
		throw new ImageError(`«${file.name}» geht nicht. ${COVER_TYPE_MESSAGE}`);
	}
	if (file.size > COVER_MAX_ORIGINAL_BYTES) {
		throw new ImageError('Das Bild ist zu gross. Erlaubt sind höchstens 20 MB.');
	}

	let bitmap;
	try {
		bitmap = await createImageBitmap(file);
	} catch {
		throw new ImageError(`«${file.name}» kann nicht gelesen werden. Ist die Datei beschädigt?`);
	}

	const scale = Math.min(1, COVER_MAX_SIDE / Math.max(bitmap.width, bitmap.height));
	const canvas = document.createElement('canvas');
	canvas.width = Math.max(1, Math.round(bitmap.width * scale));
	canvas.height = Math.max(1, Math.round(bitmap.height * scale));
	const context = canvas.getContext('2d');
	if (!context) throw new ImageError('Das Bild konnte nicht verkleinert werden.');
	// JPEG has no transparency; without this, transparent areas would turn black
	context.fillStyle = '#fff';
	context.fillRect(0, 0, canvas.width, canvas.height);
	context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
	bitmap.close();

	for (const quality of [0.85, 0.7, 0.5]) {
		/** @type {Blob | null} */
		const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
		if (blob && blob.size <= COVER_MAX_BYTES) return blob;
	}
	throw new ImageError('Das Bild konnte nicht genug verkleinert werden. Bitte wähle ein anderes.');
}
