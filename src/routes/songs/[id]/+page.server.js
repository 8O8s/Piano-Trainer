import { error, fail } from '@sveltejs/kit';
import { getSongForPractice, setStageStatus } from '#lib/server/db.js';
import { STATUS_VALUES } from '#lib/music.js';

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

/** @type {import('./$types').Actions} */
export const actions = {
	status: async ({ params, request }) => {
		const formData = await request.formData();
		const stageNumber = Number(formData.get('stage'));
		const status = String(formData.get('status') ?? '');

		if (!Number.isInteger(stageNumber) || stageNumber < 1) {
			return fail(400, { statusError: 'Ungültige Etappe.' });
		}
		if (!(/** @type {readonly string[]} */ (STATUS_VALUES).includes(status))) {
			return fail(400, { statusError: 'Ungültiger Status.' });
		}

		let found;
		try {
			found = await setStageStatus(
				params.id,
				stageNumber,
				/** @type {'offen' | 'am-ueben' | 'kann-ich'} */ (status)
			);
		} catch (err) {
			console.error('Failed to save stage status:', err);
			return fail(503, {
				statusError: 'Der Status konnte nicht gespeichert werden. Bitte versuche es später nochmals.'
			});
		}

		if (!found) {
			error(404, 'Song nicht gefunden');
		}

		return { statusSaved: stageNumber, status };
	}
};
