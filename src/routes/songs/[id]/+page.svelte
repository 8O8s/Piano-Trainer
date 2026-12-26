<script>
	import { onDestroy, onMount } from 'svelte';
	import { enhance } from '$app/forms';
	import Keyboard from '#lib/components/Keyboard.svelte';
	import PianoRoll from '#lib/components/PianoRoll.svelte';
	import StageStatus from '#lib/components/StageStatus.svelte';
	import { getAudioContext, playNote, setVolume, stopAll } from '#lib/audio.js';
	import {
		STATUS_LABELS,
		STATUS_VALUES,
		keyRange,
		nextStageAfter,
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

	let selectedNumber = $state(1);
	let position = $state(0);
	let playing = $state(false);
	let showKeyboard = $state(true);
	let soundOn = $state(true);
	let volume = $state(0.7);
	let settingsLoaded = $state(false);
	let savingStatus = $state(false);

	const song = $derived(data.song);
	const range = $derived(keyRange(song.notes));
	const stage = $derived(song.stages.find((s) => s.number === selectedNumber) ?? song.stages[0]);
	const stageData = $derived(
		stage ? notesForStage(song.notes, stage) : { notes: [], duration: 0 }
	);
	const trackCount = $derived(new Set(song.notes.map((n) => n.track)).size);
	const allDone = $derived(
		song.stages.length > 0 && song.stages.every((s) => s.status === 'kann-ich')
	);

	/** Notes sounding at the current position: MIDI note -> track */
	const active = $derived.by(() => {
		/** @type {Map<number, number>} */
		const map = new Map();
		if (!playing && position === 0) return map;
		for (const note of stageData.notes) {
			if (note.time <= position && position < note.time + note.duration) {
				map.set(note.midi, note.track);
			}
		}
		return map;
	});

	/** @type {number | undefined} */
	let frame;
	let startedAt = 0; // performance.now() in ms, adjusted for the start position

	function tick() {
		position = Math.min((performance.now() - startedAt) / 1000, stageData.duration);
		if (position >= stageData.duration) {
			stop();
			return;
		}
		frame = requestAnimationFrame(tick);
	}

	function play() {
		if (stageData.notes.length === 0) return;
		if (position >= stageData.duration) position = 0;

		if (soundOn) {
			// Created inside the click handler so Safari/iPad allows audio
			const ctx = getAudioContext();
			setVolume(volume);
			const now = ctx.currentTime + 0.05;
			for (const note of stageData.notes) {
				const end = note.time + note.duration;
				if (end <= position) continue;
				const offset = Math.max(0, note.time - position);
				playNote(note.midi, now + offset, end - Math.max(note.time, position), note.velocity);
			}
		}

		startedAt = performance.now() - position * 1000;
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
	}

	/** @param {number} number */
	function selectStage(number) {
		stop();
		selectedNumber = number;
	}

	$effect(() => {
		if (soundOn) setVolume(volume);
	});

	onMount(() => {
		try {
			const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}');
			if (typeof saved.showKeyboard === 'boolean') showKeyboard = saved.showKeyboard;
			if (typeof saved.soundOn === 'boolean') soundOn = saved.soundOn;
			if (typeof saved.volume === 'number') volume = saved.volume;
		} catch {
			// Storage unavailable (private mode etc.): keep defaults
		}
		settingsLoaded = true;
	});

	$effect(() => {
		// Do not overwrite saved settings with the defaults before they were read
		if (!settingsLoaded) return;
		const settings = JSON.stringify({ showKeyboard, soundOn, volume });
		try {
			localStorage.setItem(SETTINGS_KEY, settings);
		} catch {
			// Ignore
		}
	});

	onDestroy(() => {
		if (frame) cancelAnimationFrame(frame);
		stopAll();
	});
</script>

<svelte:head>
	<title>{song.title} – Piano-Trainer</title>
</svelte:head>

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

			<div class="controls">
				{#if playing}
					<button type="button" class="primary" onclick={pause}>Pause</button>
				{:else}
					<button
						type="button"
						class="primary"
						onclick={play}
						disabled={stageData.notes.length === 0}
					>
						Abspielen
					</button>
				{/if}
				<button type="button" onclick={stop} disabled={!playing && position === 0}>Stopp</button>

				<button
					type="button"
					class="switch"
					role="switch"
					aria-checked={showKeyboard}
					onclick={() => (showKeyboard = !showKeyboard)}
				>
					<span class="switch-track" aria-hidden="true"></span>
					Klaviatur anzeigen
				</button>

				<button
					type="button"
					class="switch"
					role="switch"
					aria-checked={soundOn}
					onclick={() => {
						soundOn = !soundOn;
						if (!soundOn) stopAll();
					}}
				>
					<span class="switch-track" aria-hidden="true"></span>
					Ton
				</button>

				<label class="volume">
					Lautstärke
					<input type="range" min="0" max="1" step="0.05" bind:value={volume} disabled={!soundOn} />
				</label>
			</div>

			{#if stageData.notes.length === 0}
				<p class="empty">In dieser Etappe gibt es keine Noten (Pause).</p>
			{:else}
				<PianoRoll
					notes={stageData.notes}
					duration={stageData.duration}
					from={range.from}
					to={range.to}
					{position}
					label="Piano-Roll der Etappe {stage?.number}: {stageData.notes.length} Noten"
				/>
				{#if showKeyboard}
					<Keyboard from={range.from} to={range.to} {active} />
				{/if}
			{/if}

			{#if trackCount > 1}
				<p class="legend">
					<span class="swatch track-0" aria-hidden="true"></span> Spur 1
					<span class="swatch track-1" aria-hidden="true"></span> Spur 2
					{#if trackCount > 2}
						<span class="swatch track-other" aria-hidden="true"></span> weitere Spuren
					{/if}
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
		/* Track colours, used by PianoRoll and Keyboard */
		--track-0: #2f7fd1;
		--track-1: #e0892b;
		--track-other: #8a5cc2;
		display: grid;
		gap: 1.5rem;
	}

	/* Landscape tablet / desktop: stage list on the left */
	@media (min-width: 900px) {
		.practice {
			grid-template-columns: 15rem 1fr;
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

	.controls {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem;
		margin-bottom: 1rem;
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

	button.primary {
		background: var(--color-accent);
		border-color: var(--color-accent);
		color: #fff;
		min-width: 8rem;
		justify-content: center;
	}

	button:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	button:focus-visible,
	.edit-link:focus-visible,
	.volume input:focus-visible {
		outline: 3px solid var(--color-text);
		outline-offset: 3px;
	}

	.switch {
		border: none;
		background: none;
		padding: 0 0.25rem;
	}

	.switch-track {
		position: relative;
		width: 2.6rem;
		height: 1.5rem;
		border-radius: 999px;
		background: #bbb;
		transition: background-color 0.15s;
	}

	.switch-track::after {
		content: '';
		position: absolute;
		top: 0.15rem;
		left: 0.15rem;
		width: 1.2rem;
		height: 1.2rem;
		border-radius: 50%;
		background: #fff;
		transition: transform 0.15s;
	}

	.switch[aria-checked='true'] .switch-track {
		background: var(--color-accent);
	}

	.switch[aria-checked='true'] .switch-track::after {
		transform: translateX(1.1rem);
	}

	.volume {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		min-height: 44px;
	}

	.volume input {
		width: 8rem;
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

	.swatch.track-0 {
		background: var(--track-0);
	}

	.swatch.track-1 {
		background: var(--track-1);
	}

	.swatch.track-other {
		background: var(--track-other);
	}

	.empty {
		color: #555;
	}

	@media (prefers-reduced-motion: reduce) {
		.switch-track,
		.switch-track::after {
			transition: none;
		}
	}
</style>
