import { error, fail, redirect } from '@sveltejs/kit';
import { deleteSong, getSongById, updateSong } from '#lib/server/db.js';
import { readCover, validateSongFields } from '#lib/server/validation.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ params }) {
	const song = await getSongById(params.id);
	if (!song) {
		error(404, 'Song nicht gefunden');
	}
	return { song };
}

/** @type {import('./$types').Actions} */
export const actions = {
	save: async ({ params, request }) => {
		const formData = await request.formData();
		const { values, errors } = validateSongFields(formData);
		const { cover, error: coverError } = await readCover(formData);

		if (Object.keys(errors).length > 0 || coverError) {
			return fail(400, { values, errors, coverError });
		}

		let found;
		try {
			found = await updateSong(params.id, values, cover);
		} catch (err) {
			console.error('Failed to update song:', err);
			return fail(503, {
				values,
				message: 'Die Änderungen konnten nicht gespeichert werden. Bitte versuche es später nochmals.'
			});
		}

		if (!found) {
			error(404, 'Song nicht gefunden');
		}

		redirect(303, `/katalog?gespeichert=${params.id}`);
	},

	delete: async ({ params }) => {
		let found;
		try {
			found = await deleteSong(params.id);
		} catch (err) {
			console.error('Failed to delete song:', err);
			return fail(503, {
				message: 'Der Song konnte nicht gelöscht werden. Bitte versuche es später nochmals.'
			});
		}

		if (!found) {
			error(404, 'Song nicht gefunden');
		}

		redirect(303, '/katalog?geloescht=1');
	}
};
