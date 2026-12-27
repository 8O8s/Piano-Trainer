<script>
	import { HAND_OPTIONS, TEMPO_OPTIONS, VIEW_OPTIONS } from '#lib/music.js';

	/**
	 * @typedef {Object} Settings
	 * @property {number} tempo Playback speed, 1 = original
	 * @property {'both' | 'right' | 'left'} hand Hand to practise
	 * @property {boolean} quietOther Play the other hand quietly instead of muting it
	 * @property {boolean} loop
	 * @property {'roll' | 'sheet'} view
	 * @property {boolean} showKeyboard
	 * @property {boolean} soundOn
	 * @property {number} volume 0..1
	 *
	 * @typedef {Object} Props
	 * @property {Settings} settings
	 * @property {boolean} playing
	 * @property {boolean} waiting Wait mode: tempo, loop and the other hand have no effect
	 * @property {boolean} canPlay
	 * @property {boolean} canStop
	 * @property {() => void} onplay
	 * @property {() => void} onpause
	 * @property {() => void} onstop
	 * @property {(patch: Partial<Settings>) => void} onchange
	 */

	/** @type {Props} */
	let { settings, playing, waiting, canPlay, canStop, onplay, onpause, onstop, onchange } = $props();
</script>

{#snippet toggle(
	/** @type {string} */ label,
	/** @type {'quietOther' | 'loop' | 'showKeyboard' | 'soundOn'} */ key,
	disabled = false
)}
	<button
		type="button"
		class="switch"
		role="switch"
		aria-checked={settings[key]}
		{disabled}
		onclick={() => onchange({ [key]: !settings[key] })}
	>
		<span class="switch-track" aria-hidden="true"></span>
		{label}
	</button>
{/snippet}

<div class="controls">
	<div class="row">
		{#if playing}
			<button type="button" class="primary" aria-keyshortcuts="Space" onclick={onpause}>Pause</button>
		{:else}
			<button
				type="button"
				class="primary"
				aria-keyshortcuts="Space"
				onclick={onplay}
				disabled={!canPlay}
			>
				Abspielen
			</button>
		{/if}
		<button type="button" onclick={onstop} disabled={!canStop}>Stopp</button>
		{@render toggle('Schleife', 'loop', waiting)}
		<span class="shortcut">Leertaste: Start/Pause</span>
	</div>

	<div class="row">
		<div class="choice" role="group" aria-labelledby="tempo-label">
			<span id="tempo-label">Tempo:</span>
			{#each TEMPO_OPTIONS as value (value)}
				<button
					type="button"
					class="option"
					aria-pressed={settings.tempo === value}
					disabled={waiting}
					onclick={() => onchange({ tempo: value })}
				>
					{value * 100} %
				</button>
			{/each}
		</div>

		<div class="choice" role="group" aria-labelledby="hand-label">
			<span id="hand-label">Hand:</span>
			{#each HAND_OPTIONS as option (option.value)}
				<button
					type="button"
					class="option"
					aria-pressed={settings.hand === option.value}
					onclick={() => onchange({ hand: option.value })}
				>
					{option.label}
				</button>
			{/each}
		</div>

		{@render toggle('Andere Hand leise mitspielen', 'quietOther', waiting || settings.hand === 'both')}
	</div>

	<div class="row">
		<div class="choice" role="group" aria-labelledby="view-label">
			<span id="view-label">Ansicht:</span>
			{#each VIEW_OPTIONS as option (option.value)}
				<button
					type="button"
					class="option"
					aria-pressed={settings.view === option.value}
					onclick={() => onchange({ view: option.value })}
				>
					{option.label}
				</button>
			{/each}
		</div>
		{@render toggle('Klaviatur anzeigen', 'showKeyboard')}
		{@render toggle('Ton', 'soundOn')}
		<label class="volume">
			Lautstärke
			<input
				type="range"
				min="0"
				max="1"
				step="0.05"
				value={settings.volume}
				oninput={(event) => onchange({ volume: event.currentTarget.valueAsNumber })}
				disabled={!settings.soundOn}
			/>
		</label>
	</div>
</div>

<style>
	.controls {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		margin-bottom: 1rem;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem 1.25rem;
	}

	.choice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
	}

	button {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		min-height: 44px;
		padding: 0 1rem;
		border: 1px solid #999;
		background: #fff;
		/* Safari on iPad does not use the page's text colour for buttons */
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

	.option[aria-pressed='true'] {
		background: var(--color-text);
		border-color: var(--color-text);
		color: #fff;
	}

	button:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	button:focus-visible,
	.volume input:focus-visible {
		outline: 3px solid var(--color-text);
		outline-offset: 3px;
	}

	button.switch {
		border: none;
		background: none;
		padding: 0 0.25rem;
		text-align: left;
	}

	.switch-track {
		position: relative;
		flex-shrink: 0;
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

	/* Only useful with a real keyboard, so hidden on touch devices */
	.shortcut {
		display: none;
		color: #555;
	}

	@media (hover: hover) and (pointer: fine) {
		.shortcut {
			display: inline;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.switch-track,
		.switch-track::after {
			transition: none;
		}
	}
</style>
