import { error } from '@sveltejs/kit';
import { getSongById } from '#lib/server/db.js';

// Minimal page for the import redirect; the edit form follows in issue #5

/** @type {import('./$types').PageServerLoad} */
export async function load({ params }) {
	const song = await getSongById(params.id);
	if (!song) {
		error(404, 'Song nicht gefunden');
	}
	return { song };
}
