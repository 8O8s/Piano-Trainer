import { fail, redirect } from '@sveltejs/kit';
import { createSong } from '#lib/server/db.js';
import { MidiImportError, parseMidi } from '#lib/server/midi.js';

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2 MB, well below Netlify and MongoDB limits

/** @type {import('./$types').Actions} */
export const actions = {
	default: async ({ request }) => {
		const formData = await request.formData();
		const file = formData.get('midi');

		if (!(file instanceof File) || file.size === 0 || !/\.midi?$/i.test(file.name)) {
			return fail(400, { error: 'Bitte wähle eine MIDI-Datei (.mid oder .midi)' });
		}

		if (file.size > MAX_FILE_SIZE) {
			return fail(400, { error: 'Die Datei ist zu gross (max. 2 MB).' });
		}

		let song;
		try {
			song = parseMidi(await file.arrayBuffer(), file.name);
		} catch (error) {
			if (error instanceof MidiImportError) {
				return fail(400, { error: error.message });
			}
			console.error('Unexpected error while parsing MIDI file:', error);
			return fail(500, { error: 'Beim Einlesen der Datei ist ein Fehler aufgetreten.' });
		}

		let id;
		try {
			id = await createSong({ ...song, composer: '' });
		} catch (error) {
			console.error('Failed to save imported song:', error);
			return fail(503, {
				error: 'Der Song konnte nicht gespeichert werden. Bitte versuche es später nochmals.'
			});
		}

		redirect(303, `/songs/${id}/bearbeiten?importiert=1`);
	}
};
