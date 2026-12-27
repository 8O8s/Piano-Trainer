import { error } from '@sveltejs/kit';
import { getCover } from '#lib/server/db.js';

/** Delivers a song's own cover image, so that song lists do not have to contain it. */
/** @type {import('./$types').RequestHandler} */
export async function GET({ params, url }) {
	let cover;
	try {
		cover = await getCover(params.id);
	} catch (err) {
		console.error('Failed to load cover:', err);
		error(503, 'Das Bild ist im Moment nicht verfügbar');
	}
	if (!cover) {
		error(404, 'Kein Bild gefunden');
	}

	return new Response(new Uint8Array(cover.data), {
		headers: {
			'Content-Type': cover.type,
			'X-Content-Type-Options': 'nosniff',
			// The address contains a version that changes with every new image
			'Cache-Control': url.searchParams.has('v')
				? 'private, max-age=31536000, immutable'
				: 'no-cache'
		}
	});
}
