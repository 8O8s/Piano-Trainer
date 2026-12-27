import { Binary, MongoClient, ObjectId } from 'mongodb';
import { DB_URI } from '$app/env/private';

const DB_NAME = 'piano-trainer';

/** Cover images are in their own collection; lists only learn whether there is one. */
const SUMMARY_PROJECTION = { title: 1, composer: 1, 'stages.status': 1, coverUpdatedAt: 1 };

/** @type {Promise<MongoClient> | undefined} */
let clientPromise;

/**
 * Returns a shared, lazily connected MongoClient.
 * A failed connection is not cached, so the next request retries.
 */
function getClient() {
	if (!clientPromise) {
		const client = new MongoClient(DB_URI, {
			// Fail fast when the database is unreachable instead of hanging for 30s
			serverSelectionTimeoutMS: 5000
		});
		clientPromise = client.connect().catch((error) => {
			clientPromise = undefined;
			throw error;
		});
	}
	return clientPromise;
}

async function getDb() {
	const client = await getClient();
	return client.db(DB_NAME);
}

/**
 * @typedef {{ id: string, title: string, composer: string, stageCount: number, doneCount: number, coverVersion: number | null }} SongSummary
 *   `coverVersion` changes with every new image; null means the song has no image of its own
 */

/**
 * Returns all songs, sorted alphabetically by title.
 * @returns {Promise<SongSummary[]>}
 */
export async function getSongs() {
	const db = await getDb();
	const songs = await db
		.collection('songs')
		.find({}, { projection: SUMMARY_PROJECTION })
		.collation({ locale: 'de' })
		.sort({ title: 1 })
		.toArray();

	return songs.map(toSummary);
}

/**
 * Returns the most recently practised songs, newest first.
 * @param {number} [limit]
 * @returns {Promise<SongSummary[]>}
 */
export async function getRecentSongs(limit = 3) {
	const db = await getDb();
	const songs = await db
		.collection('songs')
		.find(
			{ lastPracticedAt: { $exists: true } },
			{ projection: SUMMARY_PROJECTION }
		)
		.sort({ lastPracticedAt: -1 })
		.limit(limit)
		.toArray();

	return songs.map(toSummary);
}

/**
 * @param {import('mongodb').WithId<import('mongodb').Document>} song
 * @returns {SongSummary}
 */
function toSummary(song) {
	const stages = Array.isArray(song.stages) ? song.stages : [];
	return {
		id: song._id.toString(),
		title: song.title ?? 'Ohne Titel',
		composer: song.composer ?? '',
		stageCount: stages.length,
		doneCount: stages.filter((/** @type {{ status?: string }} */ s) => s.status === 'kann-ich').length,
		coverVersion: song.coverUpdatedAt?.getTime() ?? null
	};
}

/**
 * Stores a new song and returns its id.
 * @param {Record<string, unknown>} song
 * @returns {Promise<string>}
 */
export async function createSong(song) {
	const db = await getDb();
	const result = await db.collection('songs').insertOne({ ...song, createdAt: new Date() });
	return result.insertedId.toString();
}

/**
 * Parses a route id into an ObjectId, or returns null if it is not a valid id.
 * @param {string} id
 */
function toObjectId(id) {
	return /^[0-9a-f]{24}$/i.test(id) ? new ObjectId(id) : null;
}

/**
 * @typedef {{ title: string, composer: string, source: string, license: string }} SongFields
 */

/**
 * Returns a song summary by id, or null if the id is invalid or unknown.
 * @param {string} id
 * @returns {Promise<(SongFields & { id: string, stageCount: number, coverVersion: number | null }) | null>}
 */
export async function getSongById(id) {
	const _id = toObjectId(id);
	if (!_id) return null;

	const db = await getDb();
	const song = await db.collection('songs').findOne(
		{ _id },
		{ projection: { title: 1, composer: 1, source: 1, license: 1, stages: 1, coverUpdatedAt: 1 } }
	);
	if (!song) return null;

	return {
		id: song._id.toString(),
		title: song.title ?? 'Ohne Titel',
		composer: song.composer ?? '',
		source: song.source ?? '',
		license: song.license ?? '',
		stageCount: Array.isArray(song.stages) ? song.stages.length : 0,
		coverVersion: song.coverUpdatedAt?.getTime() ?? null
	};
}

/**
 * Updates the editable fields of a song. Returns false if the song does not exist.
 * @param {string} id
 * @param {SongFields} fields
 * @param {{ type: string, data: Uint8Array } | null} [cover] New image, null to remove it, undefined to keep it
 */
export async function updateSong(id, fields, cover) {
	const _id = toObjectId(id);
	if (!_id) return false;

	const db = await getDb();
	const songs = db.collection('songs');
	const covers = db.collection('covers');
	const now = new Date();

	if (cover) {
		// Image first: the song never points to an image that was not saved
		if (!(await songs.findOne({ _id }, { projection: { _id: 1 } }))) return false;
		await covers.replaceOne(
			{ _id },
			{ type: cover.type, data: new Binary(cover.data), updatedAt: now },
			{ upsert: true }
		);
	}

	const result = await songs.updateOne(
		{ _id },
		{
			$set: { ...fields, updatedAt: now, ...(cover && { coverUpdatedAt: now }) },
			...(cover === null && { $unset: { coverUpdatedAt: '' } })
		}
	);
	if (cover === null) await covers.deleteOne({ _id });
	return result.matchedCount === 1;
}

/**
 * Returns a song's own cover image, or null if there is none.
 * @param {string} id
 * @returns {Promise<{ type: string, data: Uint8Array } | null>}
 */
export async function getCover(id) {
	const _id = toObjectId(id);
	if (!_id) return null;

	const db = await getDb();
	const cover = await db.collection('covers').findOne({ _id });
	return cover ? { type: cover.type, data: cover.data.value() } : null;
}

/**
 * Deletes a song including its notes, stages and cover. Returns false if the song does not exist.
 * @param {string} id
 */
export async function deleteSong(id) {
	const _id = toObjectId(id);
	if (!_id) return false;

	const db = await getDb();
	const result = await db.collection('songs').deleteOne({ _id });
	await db.collection('covers').deleteOne({ _id });
	return result.deletedCount === 1;
}

/**
 * Loads everything the practice page needs and records the visit in lastPracticedAt.
 * Returns null if the id is invalid or unknown.
 * @param {string} id
 */
export async function getSongForPractice(id) {
	const _id = toObjectId(id);
	if (!_id) return null;

	const db = await getDb();
	const song = await db.collection('songs').findOneAndUpdate(
		{ _id },
		{ $set: { lastPracticedAt: new Date() } },
		{ projection: { title: 1, composer: 1, notes: 1, stages: 1 }, returnDocument: 'after' }
	);
	if (!song) return null;

	/** @type {import('#lib/music.js').Note[]} */
	const notes = (song.notes ?? []).map((/** @type {any} */ n) => ({
		midi: n.midi,
		time: n.time,
		duration: n.duration,
		velocity: n.velocity ?? 0.8,
		track: n.track ?? 0,
		bar: n.bar
	}));

	/** @type {import('#lib/music.js').Stage[]} */
	const stages = (song.stages ?? []).map((/** @type {any} */ s) => ({
		number: s.number,
		startBar: s.startBar,
		endBar: s.endBar,
		status: s.status ?? 'offen'
	}));

	return {
		id: song._id.toString(),
		title: song.title ?? 'Ohne Titel',
		composer: song.composer ?? '',
		notes,
		stages
	};
}

/**
 * Sets the status of one stage. Returns false if the song or the stage does not exist.
 * @param {string} id
 * @param {number} stageNumber
 * @param {'offen' | 'am-ueben' | 'kann-ich'} status
 */
export async function setStageStatus(id, stageNumber, status) {
	const _id = toObjectId(id);
	if (!_id) return false;

	const db = await getDb();
	const result = await db
		.collection('songs')
		.updateOne({ _id, 'stages.number': stageNumber }, { $set: { 'stages.$.status': status } });
	return result.matchedCount === 1;
}
