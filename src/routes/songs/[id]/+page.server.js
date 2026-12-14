import { error } from '@sveltejs/kit';
import { getSongForPractice } from '#lib/server/db.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ params }) {
	// Also updates lastPracticedAt; links to this page use data-sveltekit-preload-data="tap"
	// so that hovering a link does not count as practising
	const song = await getSongForPractice(params.id);
	if (!song) {
		error(404, 'Song nicht gefunden');
	}
	return { song };
}
