<script>
	import { onDestroy, onMount, tick as nextUpdate } from 'svelte';
	import { enhance } from '$app/forms';
	import Keyboard from '#lib/components/Keyboard.svelte';
	import PianoRoll from '#lib/components/PianoRoll.svelte';
	import PracticeControls from '#lib/components/PracticeControls.svelte';
	import StaffOrnament from '#lib/components/StaffOrnament.svelte';
	import SheetView from '#lib/components/SheetView.svelte';
	import StageStatus from '#lib/components/StageStatus.svelte';
	import WaitPanel from '#lib/components/WaitPanel.svelte';
	import {
		audioTime,
		getAudioContext,
		loadPiano,
		playNote,
		setVolume,
		stopAll
	} from '#lib/audio.js';
	import { MidiInputError, connectPiano } from '#lib/midi-input.js';
	import { nextPortion } from '#lib/playback.js';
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
	let justLearnt = $state(0); // stage number that was just set to «kann ich», for a short animation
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
		followSound();
		position = currentPosition();
		if (position >= stageData.duration) {
			if (!settings.loop) {
				stop();
				return;
			}
			position = 0;
			syncClock();
			startSound();
		}
		frame = requestAnimationFrame(tick);
	}

	// The sound is planned in portions of a few seconds, so that long songs start and stop at once.
	// All portions refer to the same start, so there are no gaps between them.
	const PLANNED_SECONDS = 3;
	const PLAN_EVERY = 500; // ms; tabs in the background slow this down to 1 s
	const SOUND_DELAY = 0.05; // seconds, so that the first notes are not late
	const MAX_DRIFT = 0.05; // seconds between sound and display
	/** @type {ReturnType<typeof setInterval> | undefined} */
	let planner;
	let soundStart = { time: 0, position: 0, pressedAt: 0 }; // see audioTime() and performance.now()
	let nextNote = 0; // index of the first note that is not planned yet

	/** Position in the song according to the clock of the sound. */
	function heardPosition() {
		return soundStart.position + (audioTime() - soundStart.time) * settings.tempo;
	}

	/** Starts the sound at the current position. */
	function startSound() {
		clearInterval(planner);
		planner = undefined;
		if (!settings.soundOn) return;
		const ctx = getAudioContext();
		setVolume(settings.volume);
		soundStart = { time: ctx.currentTime, position, pressedAt: performance.now() };
		nextNote = 0;
		planSound();
		planner = setInterval(planSound, PLAN_EVERY);
	}

	/** Schedules the notes of the next seconds. */
	function planSound() {
		const { tempo } = settings;
		const heard = heardPosition();
		const portion = nextPortion(
			stageData.notes,
			nextNote,
			heard,
			heard + PLANNED_SECONDS * tempo
		);
		nextNote = portion.next;
		for (const note of portion.due) {
			const level = !isOtherHand(note) ? 1 : settings.quietOther ? QUIET_LEVEL : 0;
			if (level === 0) continue;
			const start = Math.max(note.time, heard);
			playNote(
				note.midi,
				soundStart.time + SOUND_DELAY + (start - soundStart.position) / tempo,
				(note.time + note.duration - start) / tempo,
				note.velocity,
				level
			);
		}
	}

	/**
	 * Keeps the display close to the sound. The display runs on the system clock, which is smoother,
	 * but it waits for a slow start and for an interruption, e.g. when the iPad is locked.
	 */
	function followSound() {
		if (planner === undefined) return;
		const started = audioTime() !== soundStart.time;
		if (!started && performance.now() - soundStart.pressedAt > 1000) return; // no sound available
		const heard = heardPosition();
		const drift = MAX_DRIFT * settings.tempo;
		const shown = currentPosition();
		const corrected = Math.min(Math.max(shown, heard - drift), heard + drift);
		if (corrected === shown) return;
		position = corrected;
		syncClock();
	}

	// Called directly from click and key handlers, so Safari/iPad allows audio
	function play() {
		if (playing || waiting || stageData.notes.length === 0) return;
		waitPhase = 'off';
		if (position >= stageData.duration) position = 0;
		playing = true;
		run();
	}

	/** Lets display and sound go on from the current position. */
	function run() {
		halt();
		syncClock();
		startSound();
		frame = requestAnimationFrame(tick);
	}

	/** Stops display and sound at once. */
	function halt() {
		if (frame) cancelAnimationFrame(frame);
		clearInterval(planner);
		planner = undefined;
		stopAll();
	}

	function pause() {
		playing = false;
		halt();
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
			startSound();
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

	/** @type {HTMLUListElement | undefined} */
	let stageList = $state();

	// Keeps the selected stage visible in its scrollable list, without moving the page
	$effect(() => {
		const selected = stageList?.querySelector(`[data-stage="${selectedNumber}"]`);
		if (!stageList || !selected) return;
		const list = stageList.getBoundingClientRect();
		const item = selected.getBoundingClientRect();
		stageList.scrollBy({
			left: Math.min(0, item.left - list.left) || Math.max(0, item.right - list.right),
			top: Math.min(0, item.top - list.top) || Math.max(0, item.bottom - list.bottom)
		});
	});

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
		halt();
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
	<a class="button edit-link" href="/songs/{song.id}/bearbeiten">Bearbeiten</a>
</header>

{#if song.stages.length === 0}
	<p class="empty">Dieser Song hat keine Etappen.</p>
{:else}
	<div class="practice">
		<nav class="stages" aria-label="Etappen">
			<h2>Etappen</h2>
			<ul bind:this={stageList}>
				{#each song.stages as s (s.number)}
					<li>
						<button
							type="button"
							class="stage"
							class:just-learnt={s.number === justLearnt}
							data-stage={s.number}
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
				<div class="done-message" class:celebrate={justLearnt > 0}>
					<p role="status">Geschafft! Du kannst den ganzen Song.</p>
					<div class="ornament"><StaffOrnament animate={justLearnt > 0} /></div>
				</div>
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

			<div>
				{#if stageData.notes.length === 0}
					<p class="empty">In dieser Etappe gibt es keine Noten (Pause).</p>
				{:else}
					<div class="instrument">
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
					</div>
				{/if}

				<div class="legend-row">
					<p class="legend">
						<span class="swatch right" aria-hidden="true"></span> Rechte Hand
						<span class="swatch left" aria-hidden="true"></span> Linke Hand
					</p>
					<p class="sound-status" role="status">
						{#if pianoSound === 'loading'}
							<span class="spinner" aria-hidden="true"></span> Klavierklang wird geladen …
						{:else if pianoSound === 'failed'}
							Der Klavierklang konnte nicht geladen werden. Du hörst einen einfacheren Klang.
						{/if}
					</p>
					<span class="shortcut">Leertaste: Start/Pause</span>
				</div>
			</div>

			<div class="below">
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
								if (result.type === 'success') justLearnt = newStatus === 'kann-ich' ? number : 0;
								if (result.type === 'success' && newStatus === 'kann-ich') {
									const next = nextStageAfter(data.song.stages, number);
									if (next !== null) selectStage(next);
								}
							};
						}}
					>
						<input type="hidden" name="stage" value={stage.number} />
						<div class="status-head">
							<span id="status-label">Status von Etappe {stage.number}:</span>
							{#if savingStatus}
								<span role="status">Wird gespeichert …</span>
							{/if}
						</div>
						<div class="status-buttons" role="group" aria-labelledby="status-label">
							{#each STATUS_VALUES as value (value)}
								<button
									type="submit"
									name="status"
									{value}
									class="button status-button status-{value}"
									aria-pressed={stage.status === value}
									disabled={savingStatus}
								>
									<span aria-hidden="true">{STATUS_ICONS[value]}</span>
									{STATUS_LABELS[value]}
								</button>
							{/each}
						</div>
						{#if form?.statusError}
							<p class="status-error" role="alert">{form.statusError}</p>
						{/if}
					</form>
				{/if}
			</div>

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
		gap: var(--space-1) var(--space-4);
		margin-bottom: var(--space-3);
	}

	.song-header h1 {
		margin: 0;
		overflow-wrap: anywhere;
	}

	.composer {
		margin: 0;
		color: var(--color-text-secondary);
	}

	.edit-link {
		margin-left: auto;
		border-color: var(--color-line);
		background: none;
	}

	.practice {
		--roll-height: clamp(220px, calc(100dvh - 480px), 560px);
		--keyboard-height: 124px;
		display: grid;
		/* minmax(0, …) lets the stage row scroll instead of stretching the whole page */
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-5);
	}

	.player {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
		min-width: 0;
	}

	.below {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
		gap: var(--space-4);
		align-items: start;
	}

	h2 {
		margin: 0;
		font-size: var(--text-l);
		font-weight: 600;
		line-height: 1.3;
	}

	.stages {
		min-width: 0;
	}

	.stages h2 {
		margin-bottom: var(--space-2);
	}

	.stages ul {
		display: flex;
		gap: var(--space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.stage {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--space-1);
		width: 100%;
		min-height: 44px;
		padding: var(--space-2) var(--space-3);
		border: 2px solid transparent;
		border-radius: var(--radius-m);
		background: var(--color-surface);
		color: var(--color-text);
		font: inherit;
		text-align: start;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
		transition: background-color var(--duration-fast) ease-out;
	}

	.stage[aria-pressed='true'] {
		border-color: var(--color-selected);
		background: var(--color-surface-raised);
	}

	.stage:focus-visible {
		outline-offset: -5px;
	}

	@media (hover: hover) {
		.stage:hover {
			background: var(--color-surface-raised);
		}
	}

	.stage-name {
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	/* Portrait / narrow: stages as a row that scrolls sideways; cut-off cards show there is more */
	@media (max-width: 899px) {
		.stages ul {
			padding-right: var(--space-5);
			overflow-x: auto;
			mask-image: linear-gradient(to right, #000 calc(100% - var(--space-5)), transparent);
		}

		.stages li {
			flex: 0 0 11.5rem;
		}
	}

	/* Landscape tablet / desktop: stages as a rail on the left that stays in view */
	@media (min-width: 900px) {
		.practice {
			grid-template-columns: 13rem minmax(0, 1fr);
			align-items: start;
		}

		.stages {
			position: sticky;
			top: calc(var(--navbar-height) + env(safe-area-inset-top) + var(--space-4));
		}

		.stages ul {
			flex-direction: column;
			max-height: calc(100dvh - 9rem);
			padding-bottom: var(--space-5);
			overflow-y: auto;
			/* Fades out at the end, so it is clear that the list goes on */
			mask-image: linear-gradient(#000 calc(100% - var(--space-5)), transparent);
		}
	}

	.done-message {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0 var(--space-5);
		padding: var(--space-2) var(--space-4);
		border-left: 4px solid var(--color-accent-text);
		border-radius: var(--radius-s);
		background: var(--color-accent-soft);
		color: var(--color-on-accent-soft);
	}

	.done-message p {
		margin: var(--space-2) 0;
		font-family: var(--font-title);
		font-size: var(--text-xl);
		line-height: 1.3;
	}

	.ornament {
		width: 10rem;
	}

	/* Rare moments only; the status text and the message stay as the lasting sign */
	@media (prefers-reduced-motion: no-preference) {
		.just-learnt {
			animation: learnt 800ms ease-out;
		}

		.just-learnt :global(.badge) {
			animation: badge-in 300ms var(--ease-out);
		}

		.celebrate {
			animation: message-in 300ms var(--ease-out);
		}
	}

	@keyframes learnt {
		from {
			border-color: var(--status-kann-text);
			background: var(--status-kann-line);
		}
	}

	@keyframes badge-in {
		from {
			transform: scale(0.8);
		}
	}

	@keyframes message-in {
		from {
			opacity: 0;
			transform: translateY(12px);
		}
	}

	.status-form {
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
	}

	.status-head {
		display: flex;
		justify-content: space-between;
		gap: var(--space-3);
		max-width: 24rem;
		color: var(--color-text-secondary);
		font-size: var(--text-s);
	}

	.status-buttons {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	.status-button {
		padding: 0 var(--space-3);
	}

	/* Pressed state uses the status colour; the text always names the status */
	.status-button[aria-pressed='true'] {
		box-shadow: inset 0 0 0 1px currentColor;
		font-weight: 600;
	}

	.status-button.status-offen[aria-pressed='true'] {
		border-color: var(--status-offen-text);
		background: var(--status-offen-bg);
		color: var(--status-offen-text);
	}

	.status-button.status-am-ueben[aria-pressed='true'] {
		border-color: var(--status-ueben-text);
		background: var(--status-ueben-bg);
		color: var(--status-ueben-text);
	}

	.status-button.status-kann-ich[aria-pressed='true'] {
		border-color: var(--status-kann-text);
		background: var(--status-kann-bg);
		color: var(--status-kann-text);
	}

	.status-error {
		margin: 0;
		color: var(--color-error);
	}

	/* Roll and keyboard form one object */
	.instrument {
		border-radius: var(--radius-m);
		overflow: hidden;
		box-shadow: var(--shadow-2);
	}

	.keyboard-area {
		/* Keeps the wait mode panel below the keys in view, too */
		scroll-margin-bottom: 13rem;
	}

	.legend-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0 var(--space-4);
		/* Always takes up one line, so nothing moves when the message disappears */
		min-height: 1.5rem;
		margin-top: var(--space-2);
		color: var(--color-text-secondary);
		font-size: var(--text-s);
	}

	.legend,
	.sound-status {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2);
		margin: 0;
	}

	/* Only useful with a real keyboard, so hidden on touch devices */
	.shortcut {
		display: none;
	}

	@media (hover: hover) and (pointer: fine) {
		.shortcut {
			display: inline;
		}
	}

	.swatch {
		display: inline-block;
		width: 1.25rem;
		height: 0.625rem;
		border-radius: 3px;
	}

	.swatch.right {
		background: var(--hand-right);
	}

	/* The line inside marks the left hand without relying on the colour */
	.swatch.left {
		margin-left: var(--space-2);
		background: linear-gradient(var(--hand-left-mark), var(--hand-left-mark)) center / 2px 100% no-repeat var(--hand-left);
	}

	.spinner {
		width: 1rem;
		height: 1rem;
		border: 2px solid var(--color-control-line);
		border-top-color: var(--color-accent-text);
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

	.hint {
		max-width: 75ch;
		margin: 0;
		color: var(--color-text-secondary);
		font-size: var(--text-s);
	}

	.empty {
		color: var(--color-text-secondary);
	}
</style>
