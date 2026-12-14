import { getRecentSongs } from '#lib/server/db.js';

/** @type {import('./$types').PageServerLoad} */
export async function load() {
	try {
		return { recentSongs: await getRecentSongs(3), dbError: false };
	} catch (error) {
		console.error('Failed to load recently practised songs:', error);
		return { recentSongs: [], dbError: true };
	}
}
