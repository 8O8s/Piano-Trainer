<script>
	import { onDestroy, onMount, tick as nextUpdate } from 'svelte';
	import { enhance } from '$app/forms';
	import Keyboard from '#lib/components/Keyboard.svelte';
	import PianoRoll from '#lib/components/PianoRoll.svelte';
	import PracticeControls from '#lib/components/PracticeControls.svelte';
	import SheetView from '#lib/components/SheetView.svelte';
	import StageStatus from '#lib/components/StageStatus.svelte';
	import WaitPanel from '#lib/components/WaitPanel.svelte';
	import { getAudioContext, loadPiano, playNote, setVolume, stopAll } from '#lib/audio.js';
	import { MidiInputError, connectPiano } from '#lib/midi-input.js';
	import { chordsFor, noteCount, pressKey, startState } from '#lib/wait-mode.js';
	import {
		STATUS_LABELS,
		STATUS_VALUES,
		assignHands,
		barStarts,
		keyRange,
		nextStageAfter,
		noteName,
		notesForStage
	} from '#lib/music.js';

	/** @type {import('./$types').PageProps} */
	let { data, form } = $props();

	const STATUS_ICONS = /** @type {Record<string, string>} */ ({
		offen: '○',
		'am-ueben': '◐',
		'kann-ich': '✓'
	});

	const SETTINGS_KEY = 'piano-trainer:practice-settings';
	const QUIET_LEVEL = 0.3; // loudness of the other hand with «Andere Hand leise mitspielen»

	let selectedNumber = $state(1);
	let position = $state(0);
	let playing = $state(false);
	/** @type {import('svelte').ComponentProps<typeof PracticeControls>['settings']} */
	let settings = $state({
		tempo: 1,
		hand: 'both',
		quietOther: false,
		loop: false,
		view: 'roll',
		showKeyboard: true,
		soundOn: true,
		volume: 0.7
	});
	let settingsLoaded = $state(false);
	let savingStatus = $state(false);
	/** @type {'loading' | 'ready' | 'failed'} */
	let pianoSound = $state('loading');

	/** @type {'off' | 'on' | 'done'} */
	let waitPhase = $state('off');
	let waitState = $state.raw(startState());
	let feedback = $state('');
	let feedbackWrong = $state(false);
	/** Keys currently held down (or just released) by the user
	 * @type {Map<number, 'right' | 'wrong' | 'free'>} */
	let pressed = $state.raw(new Map());

	/** @type {string[] | null} */
	let devices = $state(null);
	let connecting = $state(false);
	let midiNotice = $state('');
	/** @type {(() => void) | undefined} */
	let closePiano;
	let destroyed = false;

	const song = $derived(data.song);
	const range = $derived(keyRange(song.notes));
	// Plain numbers, so saving a status does not load the sound again
	const lowestKey = $derived(range.from);
	const highestKey = $derived(range.to);
	const hands = $derived(assignHands(song.notes));
	const stage = $derived(song.stages.find((s) => s.number === selectedNumber) ?? song.stages[0]);
	const stageData = $derived(
		stage ? notesForStage(hands.notes, stage) : { notes: [], duration: 0, start: 0 }
	);
	const songBars = $derived(barStarts(song.notes));
	/** Bar lines of the stage including its end; none before the first note */
	const barLines = $derived(
		songBars
			.filter(({ bar }) => stage && bar >= stage.startBar && bar <= stage.endBar + 1)
			.map(({ bar, time }) => ({ bar, time: time - stageData.start }))
			.filter(({ time }) => time > -0.01)
	);
	const allDone = $derived(
		song.stages.length > 0 && song.stages.every((s) => s.status === 'kann-ich')
	);

	/** @param {import('#lib/music.js').HandNote} note */
	const isOtherHand = (note) => settings.hand !== 'both' && note.hand !== settings.hand;

	const chords = $derived(chordsFor(stageData.notes, settings.hand));
	const waiting = $derived(waitPhase === 'on');
	/** Keys of the current chord that are still missing */
	const wantedKeys = $derived(
		waiting ? (chords[waitState.index]?.keys ?? []).filter((k) => !waitState.hits.includes(k)) : []
	);
	const notesDone = $derived(
		noteCount(chords.slice(0, waitState.index)) + waitState.hits.length
	);
	/** Correct keys of an unfinished chord stay green until it is complete */
	const shownPressed = $derived(
		new Map([
			...(waiting ? waitState.hits : []).map((k) => /** @type {const} */ ([k, 'right'])),
			...pressed
		])
	);

	/** Highlighted keys by MIDI number: sounding notes, or the wanted ones in wait mode */
	const active = $derived.by(() => {
		/** @type {Map<number, { hand: 'right' | 'left', pale: boolean }>} */
		const map = new Map();
		if (waiting) {
			const { time } = chords[waitState.index] ?? { time: 0 };
			for (const key of wantedKeys) {
				const note = stageData.notes.find(
					(n) => n.midi === key && n.time >= time && !isOtherHand(n)
				);
				map.set(key, { hand: note?.hand ?? 'right', pale: false });
			}
			return map;
		}
		if (!playing && position === 0) return map;
		for (const note of stageData.notes) {
			if (note.time <= position && position < note.time + note.duration) {
				const pale = isOtherHand(note);
				// If both hands share a key, the hand being practised wins
				if (pale && map.has(note.midi)) continue;
				map.set(note.midi, { hand: note.hand, pale });
			}
		}
		return map;
	});

	/** @type {number | undefined} */
	let frame;
	let startedAt = 0; // performance.now() in ms at which position 0 would have been played

	// `position` is always in song seconds; `tempo` converts between song time and real time
	function currentPosition() {
		const elapsed = (performance.now() - startedAt) / 1000;
		return Math.min(elapsed * settings.tempo, stageData.duration);
	}

	function syncClock() {
		startedAt = performance.now() - (position / settings.tempo) * 1000;
	}

	function tick() {
		position = currentPosition();
		if (position >= stageData.duration) {
			if (!settings.loop) {
				stop();
				return;
			}
			position = 0;
			syncClock();
			scheduleNotes();
		}
		frame = requestAnimationFrame(tick);
	}

	/** Schedules the sound of all notes from the current position to the end of the stage. */
	function scheduleNotes() {
		if (!settings.soundOn) return;
		const { tempo } = settings;
		const ctx = getAudioContext();
		setVolume(settings.volume);
		const now = ctx.currentTime + 0.05;
		for (const note of stageData.notes) {
			const end = note.time + note.duration;
			if (end <= position) continue;
			const level = !isOtherHand(note) ? 1 : settings.quietOther ? QUIET_LEVEL : 0;
			if (level === 0) continue;
			const start = Math.max(note.time, position);
			playNote(
				note.midi,
				now + (start - position) / tempo,
				(end - start) / tempo,
				note.velocity,
				level
			);
		}
	}

	// Called directly from click and key handlers, so Safari/iPad allows audio
	function play() {
		if (playing || waiting || stageData.notes.length === 0) return;
		waitPhase = 'off';
		if (position >= stageData.duration) position = 0;
		syncClock();
		scheduleNotes();
		playing = true;
		frame = requestAnimationFrame(tick);
	}

	function pause() {
		playing = false;
		if (frame) cancelAnimationFrame(frame);
		stopAll();
	}

	function stop() {
		pause();
		position = 0;
		waitPhase = 'off';
	}

	/** @type {HTMLDivElement | undefined} */
	let keyboardArea = $state();

	async function startWaiting() {
		stop();
		if (chords.length === 0) return;
		waitState = startState();
		feedback = '';
		feedbackWrong = false;
		waitPhase = 'on';
		position = chords[0].time;
		// The keys to play must be visible
		await nextUpdate();
		keyboardArea?.scrollIntoView({ block: 'nearest' });
	}

	/** @param {number} midi */
	function evaluateKey(midi) {
		const result = pressKey(chords, waitState, midi);
		const advanced = result.state.index > waitState.index;
		waitState = result.state;
		feedbackWrong = !result.correct;
		feedback = result.correct ? `✓ ${noteName(midi)} ist richtig` : `✗ ${noteName(midi)} ist falsch`;
		if (advanced && waitState.index === chords.length) {
			waitPhase = 'done';
			position = 0;
		} else if (advanced) {
			position = chords[waitState.index].time;
		}
		return result.correct ? 'right' : 'wrong';
	}

	const MIN_SHOWN_MS = 350; // short taps stay visible for a moment
	/** @type {Map<number, number>} */
	const pressedAt = new Map();

	/** @param {number} midi */
	function keyDown(midi) {
		pressedAt.set(midi, performance.now());
		pressed = new Map(pressed).set(midi, waiting ? evaluateKey(midi) : 'free');
	}

	/** @param {number} midi */
	function keyUp(midi) {
		const since = pressedAt.get(midi);
		if (since === undefined) return;
		const remaining = MIN_SHOWN_MS - (performance.now() - since);
		setTimeout(() => {
			if (pressedAt.get(midi) !== since) return; // pressed again meanwhile
			pressedAt.delete(midi);
			const rest = new Map(pressed);
			rest.delete(midi);
			pressed = rest;
		}, Math.max(0, remaining));
	}

	/** Key of the on-screen keyboard; a real piano makes its own sound.
	 * @param {number} midi */
	function screenKeyDown(midi) {
		if (settings.soundOn) {
			const ctx = getAudioContext();
			setVolume(settings.volume);
			playNote(midi, ctx.currentTime, 0.6);
		}
		keyDown(midi);
	}

	async function connect() {
		connecting = true;
		midiNotice = '';
		try {
			const piano = await connectPiano({
				onkey: (midi, down) => (down ? keyDown(midi) : keyUp(midi)),
				ondevices: (names) => {
					if (names.length < (devices?.length ?? 0)) {
						midiNotice =
							'Das Klavier wurde getrennt. Schliesse es wieder an oder spiele auf der Klaviatur unten.';
						// Its keys can no longer be released
						pressedAt.clear();
						pressed = new Map();
					} else {
						midiNotice = '';
					}
					devices = names;
				}
			});
			if (destroyed) piano.close();
			closePiano = piano.close;
			devices = piano.names;
		} catch (err) {
			midiNotice =
				err instanceof MidiInputError ? err.message : 'Das Klavier konnte nicht verbunden werden.';
		} finally {
			connecting = false;
		}
	}

	/** @param {number} number */
	function selectStage(number) {
		const wasWaiting = waiting;
		stop();
		selectedNumber = number;
		if (wasWaiting) startWaiting();
	}

	/**
	 * Applies changed settings; while playing, continues from the current position.
	 * @param {Partial<typeof settings>} patch
	 */
	function changeSettings(patch) {
		if (playing) position = currentPosition();
		Object.assign(settings, patch);

		// The other hand has other notes, so the exercise starts again
		if ('hand' in patch && waitPhase !== 'off') {
			if (waiting) startWaiting();
			else stop();
		}
		if ('volume' in patch) setVolume(settings.volume);
		if (playing && ['tempo', 'hand', 'quietOther', 'soundOn'].some((key) => key in patch)) {
			syncClock();
			stopAll();
			scheduleNotes();
		}
	}

	/**
	 * Space starts and pauses, except where it already has a meaning.
	 * @param {KeyboardEvent} event
	 */
	function onKeydown(event) {
		if (event.key !== ' ' || event.ctrlKey || event.metaKey || event.altKey) return;
		const target = event.target instanceof Element ? event.target : null;
		if (target?.closest('input, textarea, select, button, [contenteditable]')) return;
		if (stageData.notes.length === 0 || waiting) return;

		event.preventDefault(); // no scrolling
		if (event.repeat) return;
		if (playing) pause();
		else play();
	}

	/**
	 * Releases the focus after a click or tap (detail > 0), so that Space plays afterwards
	 * instead of pressing the same button again. Keyboard users keep their focus.
	 * @param {MouseEvent} event
	 */
	function onClick(event) {
		if (event.detail === 0 || !(event.target instanceof Element)) return;
		event.target.closest('button')?.blur();
	}

	onMount(() => {
		try {
			const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}');
			if (saved.view === 'roll' || saved.view === 'sheet') settings.view = saved.view;
			if (typeof saved.showKeyboard === 'boolean') settings.showKeyboard = saved.showKeyboard;
			if (typeof saved.soundOn === 'boolean') settings.soundOn = saved.soundOn;
			if (typeof saved.volume === 'number') settings.volume = saved.volume;
		} catch {
			// Storage unavailable (private mode etc.): keep defaults
		}
		settingsLoaded = true;
	});

	$effect(() => {
		// Do not overwrite saved settings with the defaults before they were read
		if (!settingsLoaded) return;
		// Tempo, hand and loop are deliberately not saved: every visit starts with the original
		const { view, showKeyboard, soundOn, volume } = settings;
		const saved = JSON.stringify({ view, showKeyboard, soundOn, volume });
		try {
			localStorage.setItem(SETTINGS_KEY, saved);
		} catch {
			// Ignore
		}
	});

	// Loads the recordings this song needs; until then the synth plays
	$effect(() => {
		let current = true;
		pianoSound = 'loading';
		loadPiano(lowestKey, highestKey)
			.then(() => current && (pianoSound = 'ready'))
			.catch((err) => {
				console.warn('Piano samples not available:', err);
				if (current) pianoSound = 'failed';
			});
		return () => (current = false);
	});

	onDestroy(() => {
		destroyed = true;
		closePiano?.();
		if (frame) cancelAnimationFrame(frame);
		stopAll();
	});
</script>

<svelte:head>
	<title>{song.title} – Piano-Trainer</title>
</svelte:head>

<svelte:window onkeydown={onKeydown} onclick={onClick} />

<header class="song-header">
	<h1>{song.title}</h1>
	{#if song.composer}
		<p class="composer">{song.composer}</p>
	{/if}
	<a class="edit-link" href="/songs/{song.id}/bearbeiten">Bearbeiten</a>
</header>

{#if song.stages.length === 0}
	<p class="empty">Dieser Song hat keine Etappen.</p>
{:else}
	<div class="practice">
		<nav class="stages" aria-label="Etappen">
			<h2>Etappen</h2>
			<ul>
				{#each song.stages as s (s.number)}
					<li>
						<button
							type="button"
							class="stage"
							aria-pressed={s.number === stage?.number}
							onclick={() => selectStage(s.number)}
						>
							<span class="stage-name">
								Etappe {s.number} · Takt {s.startBar}{s.endBar > s.startBar ? `–${s.endBar}` : ''}
							</span>
							<StageStatus status={s.status} />
						</button>
					</li>
				{/each}
			</ul>
		</nav>

		<section class="player" aria-label="Übungsbereich">
			{#if allDone}
				<p class="done-message" role="status">Geschafft! Du kannst den ganzen Song.</p>
			{/if}

			{#if stage}
				<form
					class="status-form"
					method="POST"
					action="?/status"
					use:enhance={({ formData }) => {
						const newStatus = formData.get('status');
						const number = Number(formData.get('stage'));
						savingStatus = true;
						return async ({ result, update }) => {
							// Reloads the song, so list, progress and «Geschafft!» stay in sync
							await update({ reset: false });
							savingStatus = false;
							if (result.type === 'success' && newStatus === 'kann-ich') {
								const next = nextStageAfter(data.song.stages, number);
								if (next !== null) selectStage(next);
							}
						};
					}}
				>
					<input type="hidden" name="stage" value={stage.number} />
					<span class="status-label" id="status-label">Status von Etappe {stage.number}:</span>
					<div class="status-buttons" role="group" aria-labelledby="status-label">
						{#each STATUS_VALUES as value (value)}
							<button
								type="submit"
								name="status"
								{value}
								class="status-button status-{value}"
								aria-pressed={stage.status === value}
								disabled={savingStatus}
							>
								<span aria-hidden="true">{STATUS_ICONS[value]}</span>
								{STATUS_LABELS[value]}
							</button>
						{/each}
					</div>
					{#if savingStatus}
						<span class="saving" role="status">Wird gespeichert …</span>
					{/if}
					{#if form?.statusError}
						<p class="status-error" role="alert">{form.statusError}</p>
					{/if}
				</form>
			{/if}

			<PracticeControls
				{settings}
				{playing}
				{waiting}
				canPlay={stageData.notes.length > 0 && !waiting}
				canStop={playing || waiting || position > 0}
				onplay={play}
				onpause={pause}
				onstop={stop}
				onchange={changeSettings}
			/>
			{#if stageData.notes.length > 0}
				<WaitPanel
					phase={waitPhase}
					canStart={chords.length > 0}
					wanted={wantedKeys.map(noteName).join(' + ')}
					{feedback}
					{feedbackWrong}
					done={notesDone}
					total={noteCount(chords)}
					firstTry={waitState.firstTry}
					{devices}
					{connecting}
					notice={midiNotice}
					onconnect={connect}
					onstart={startWaiting}
					onend={stop}
				/>
			{/if}
			<p class="sound-status" role="status">
				{#if pianoSound === 'loading'}
					<span class="spinner" aria-hidden="true"></span> Klavierklang wird geladen …
				{:else if pianoSound === 'failed'}
					Der Klavierklang konnte nicht geladen werden. Du hörst einen einfacheren Klang.
				{/if}
			</p>

			{#if stageData.notes.length === 0}
				<p class="empty">In dieser Etappe gibt es keine Noten (Pause).</p>
			{:else}
				{#if settings.view === 'sheet'}
					<SheetView
						notes={stageData.notes}
						duration={stageData.duration}
						{barLines}
						lastBar={stage?.endBar ?? 0}
						{position}
						{waiting}
						hand={settings.hand}
						label="Noten der Etappe {stage?.number}: {stageData.notes.length} Noten"
					/>
				{:else}
					<PianoRoll
						notes={stageData.notes}
						duration={stageData.duration}
						from={range.from}
						to={range.to}
						{position}
						hand={settings.hand}
						label="Piano-Roll der Etappe {stage?.number}: {stageData.notes.length} Noten"
					/>
				{/if}
				{#if settings.showKeyboard || waitPhase !== 'off'}
					<div class="keyboard-area" bind:this={keyboardArea}>
						<Keyboard
							from={range.from}
							to={range.to}
							{active}
							pressed={shownPressed}
							onpress={waitPhase !== 'off' ? screenKeyDown : undefined}
							onrelease={keyUp}
						/>
					</div>
				{/if}
			{/if}

			<p class="legend">
				<span class="swatch right" aria-hidden="true"></span> Rechte Hand
				<span class="swatch left" aria-hidden="true"></span> Linke Hand
			</p>
			{#if settings.view === 'sheet'}
				<p class="hint">
					Vereinfachte Ansicht: ohne Notenwerte, Balken und Pausen. Der Abstand zeigt, wann ein Ton
					kommt.
				</p>
			{/if}
			{#if hands.estimated}
				<p class="hint">
					Die Aufteilung auf die Hände ist geschätzt: Töne ab C4 gelten als rechte Hand, tiefere als
					linke.
				</p>
			{/if}
		</section>
	</div>
{/if}

<style>
	.song-header {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.5rem 1rem;
		margin-bottom: 1.5rem;
	}

	.song-header h1 {
		margin: 0;
	}

	.composer {
		margin: 0;
		color: #555;
		font-size: 1.125rem;
	}

	.edit-link {
		margin-left: auto;
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		color: var(--color-text);
	}

	.practice {
		/* Hand colours, used by PianoRoll and Keyboard */
		--hand-right: #2f7fd1;
		--hand-right-pale: #c5dcf2;
		--hand-left: #e0892b;
		--hand-left-pale: #f6dcbf;
		display: grid;
		/* minmax(0, …) lets the stage row scroll instead of stretching the whole page */
		grid-template-columns: minmax(0, 1fr);
		gap: 1.5rem;
	}

	/* Landscape tablet / desktop: stage list on the left */
	@media (min-width: 900px) {
		.practice {
			grid-template-columns: 15rem minmax(0, 1fr);
			align-items: start;
		}
	}

	h2 {
		margin: 0 0 0.75rem;
		font-size: 1.25rem;
		font-weight: normal;
	}

	.stages ul {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* Portrait / narrow: stages as a horizontal, scrollable row */
	@media (max-width: 899px) {
		.stages ul {
			flex-direction: row;
			overflow-x: auto;
			padding-bottom: 0.5rem;
		}

		.stage {
			min-width: 11rem;
		}
	}

	.stage {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.25rem;
		width: 100%;
		min-height: 44px;
		padding: 0.6rem 0.8rem;
		background: var(--color-surface);
		border: 2px solid transparent;
		font: inherit;
		text-align: left;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}

	.stage[aria-pressed='true'] {
		background: #fff;
		border-color: var(--color-text);
	}

	.stage-name {
		font-size: 1.05rem;
	}

	.done-message {
		margin: 0 0 1rem;
		padding: 0.75rem 1rem;
		background: #e3f4ea;
		border-left: 4px solid var(--color-accent);
		font-size: 1.2rem;
	}

	.status-form {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 0.75rem;
		margin-bottom: 1rem;
		padding-bottom: 1rem;
		border-bottom: 1px solid #ddd;
	}

	.status-label {
		font-size: 1.05rem;
	}

	.status-buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	/* Pressed state uses the status colour; the text always names the status */
	.status-button[aria-pressed='true'] {
		border-width: 2px;
		font-weight: bold;
	}

	.status-button.status-offen[aria-pressed='true'] {
		background: #ededed;
		border-color: #555;
		color: #222;
	}

	.status-button.status-am-ueben[aria-pressed='true'] {
		background: #fff3cd;
		border-color: #c28a00;
		color: #5c4200;
	}

	.status-button.status-kann-ich[aria-pressed='true'] {
		background: #e3f4ea;
		border-color: var(--color-accent);
		color: #0a5732;
	}

	.saving {
		color: #555;
	}

	.status-error {
		flex-basis: 100%;
		margin: 0;
		color: #b00020;
	}

	button {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		min-height: 44px;
		padding: 0 1rem;
		border: 1px solid #999;
		background: #fff;
		/* Safari on iPad defaults to white text for submit buttons (white on white) */
		color: var(--color-text);
		font: inherit;
		font-size: 1.05rem;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}

	button:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	button:focus-visible,
	.edit-link:focus-visible {
		outline: 3px solid var(--color-text);
		outline-offset: 3px;
	}

	.sound-status {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		/* Always takes up one line, so nothing moves when the message disappears */
		min-height: 1.5rem;
		margin: 0 0 0.5rem;
		color: #555;
	}

	.spinner {
		width: 1rem;
		height: 1rem;
		border: 2px solid #bbb;
		border-top-color: var(--color-accent);
		border-radius: 50%;
		animation: spin 0.9s linear infinite;
	}

	@keyframes spin {
		to {
			transform: rotate(1turn);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.spinner {
			animation: none;
		}
	}

	.keyboard-area {
		scroll-margin-bottom: 1rem;
	}

	.legend {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem;
		margin-top: 0.75rem;
		color: #444;
	}

	.swatch {
		display: inline-block;
		width: 1rem;
		height: 1rem;
		margin-left: 0.6rem;
		border: 1px solid rgb(0 0 0 / 0.3);
	}

	.swatch.right {
		background: var(--hand-right);
	}

	.swatch.left {
		background: var(--hand-left);
	}

	.hint {
		margin: 0.25rem 0 0;
		color: #555;
	}

	.empty {
		color: #555;
	}
</style>
