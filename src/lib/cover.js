// Song cover helpers shared by browser and server

/** Longest side of a stored cover in pixels. */
export const COVER_MAX_SIDE = 600;
/** Limit for the prepared image; the server rejects anything larger. */
export const COVER_MAX_BYTES = 500 * 1024;
/** Limit for the original file chosen by the user, before it is scaled down. */
export const COVER_MAX_ORIGINAL_BYTES = 20 * 1024 * 1024;
export const COVER_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const COVER_TYPE_MESSAGE = 'Bitte wähle ein Bild im Format JPG, PNG oder WebP.';

const PATTERNS = /** @type {const} */ (['circles', 'keys', 'waves', 'diagonals']);

/**
 * Deterministic design for songs without their own image: the same title and composer
 * always give the same colours and pattern.
 * @param {string} title
 * @param {string} composer
 */
export function coverDesign(title, composer) {
	// FNV-1a hash
	let hash = 0x811c9dc5;
	for (const char of `${title}\n${composer}`) {
		hash = Math.imul(hash ^ (char.codePointAt(0) ?? 0), 0x01000193) >>> 0;
	}
	const hue = hash % 360;
	return {
		background: `hsl(${hue} 45% 32%)`,
		shape: `hsl(${(hue + 35) % 360} 55% 62%)`,
		pattern: PATTERNS[(hash >>> 12) % PATTERNS.length],
		letter: (title.match(/[\p{L}\p{N}]/u)?.[0] ?? '♪').toUpperCase()
	};
}

/**
 * Address of a song's own cover. The version changes with every new image, so the browser
 * can cache covers for a long time.
 * @param {string} id
 * @param {number} version
 */
export function coverUrl(id, version) {
	return `/songs/${id}/cover?v=${version}`;
}
