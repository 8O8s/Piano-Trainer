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
	 * @property {'bar' | 'dock' | 'column'} [layout]
	 */

	/** @type {Props} */
	let {
		settings,
		playing,
		waiting,
		canPlay,
		canStop,
		onplay,
		onpause,
		onstop,
		onchange,
		layout = 'bar'
	} = $props();

	const TEMPOS = TEMPO_OPTIONS.map((value) => ({ value, label: `${value * 100} %` }));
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

{#snippet choice(
	/** @type {string} */ id,
	/** @type {string} */ label,
	/** @type {'tempo' | 'hand' | 'view'} */ key,
	/** @type {readonly { value: string | number, label: string }[]} */ options,
	disabled = false
)}
	<div class="choice" role="group" aria-labelledby={id}>
		<span class="choice-label" {id}>{label}</span>
		<div class="segments">
			{#each options as option (option.value)}
				<button
					type="button"
					class="option"
					aria-pressed={settings[key] === option.value}
					{disabled}
					onclick={() => onchange({ [key]: option.value })}
				>
					{option.label}
				</button>
			{/each}
		</div>
	</div>
{/snippet}

{#snippet playButton()}
	<button
		type="button"
		class="button primary"
		aria-keyshortcuts="Space"
		onclick={playing ? onpause : onplay}
		disabled={!playing && !canPlay}
	>
		<svg viewBox="0 0 16 16" aria-hidden="true">
			{#if playing}
				<path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" />
			{:else}
				<path d="M4.5 2.2v11.6L13.5 8z" />
			{/if}
		</svg>
		{playing ? 'Pause' : 'Abspielen'}
	</button>
{/snippet}

{#snippet stopButton()}
	<button type="button" class="button stop" onclick={onstop} disabled={!canStop}>
		<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5h9v9h-9z" /></svg>
		Stopp
	</button>
{/snippet}

{#snippet loop()}{@render toggle('Schleife', 'loop', waiting)}{/snippet}
{#snippet tempo()}{@render choice('tempo-label', 'Tempo:', 'tempo', TEMPOS, waiting)}{/snippet}
{#snippet hand()}{@render choice('hand-label', 'Hand:', 'hand', HAND_OPTIONS)}{/snippet}
{#snippet view()}{@render choice('view-label', 'Ansicht:', 'view', VIEW_OPTIONS)}{/snippet}
{#snippet quietOther()}
	{@render toggle('Andere Hand leise mitspielen', 'quietOther', waiting || settings.hand === 'both')}
{/snippet}
{#snippet keyboard()}{@render toggle('Klaviatur anzeigen', 'showKeyboard')}{/snippet}
{#snippet sound()}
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
{/snippet}

<div class="light">
	<div class="controls {layout}">
		{#if layout === 'bar'}
			<div class="row">
				{@render playButton()}
				{@render stopButton()}
				{@render tempo()}
				{@render hand()}
				{@render loop()}
			</div>
			<div class="row minor">
				{@render view()}
				{@render quietOther()}
				{@render keyboard()}
				{@render sound()}
			</div>
		{:else if layout === 'dock'}
			<div class="row spread">
				{@render tempo()}
				<div class="row transport">
					{@render stopButton()}
					{@render playButton()}
					{@render loop()}
				</div>
				{@render hand()}
			</div>
			<div class="row minor spread">
				{@render view()}
				{@render keyboard()}
				{@render sound()}
				{@render quietOther()}
			</div>
		{:else}
			{@render playButton()}
			<div class="row split">{@render stopButton()}{@render loop()}</div>
			{@render tempo()}
			{@render hand()}
			{@render quietOther()}
			<div class="minor column-minor">
				{@render view()}
				{@render keyboard()}
				{@render sound()}
			</div>
		{/if}
	</div>
</div>

<style>
	/* Soft stage lights, only behind the control bar: they make the frosted glass visible */
	.light {
		container: controls / inline-size;
		position: relative;
		isolation: isolate;
	}

	.light::before {
		content: '';
		position: absolute;
		inset: -8px;
		z-index: -1;
		border-radius: 24px;
		background:
			radial-gradient(22rem 9rem at 12% 20%, rgb(11 125 69 / 0.55), transparent 70%),
			radial-gradient(24rem 10rem at 62% 90%, rgb(47 127 209 / 0.35), transparent 70%),
			radial-gradient(18rem 9rem at 95% 10%, rgb(240 154 62 / 0.28), transparent 70%);
		pointer-events: none;
	}

	.controls {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		padding: var(--space-3);
		border: 1px solid rgb(255 255 255 / 0.14);
		border-radius: 18px;
		/* Opaque where the browser cannot blur the background */
		background: var(--color-surface);
		box-shadow:
			inset 0 1px 0 rgb(255 255 255 / 0.1),
			0 12px 32px rgb(0 0 0 / 0.35);
	}

	@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
		.controls {
			background: rgb(33 31 25 / 0.62);
			-webkit-backdrop-filter: blur(20px) saturate(1.4);
			backdrop-filter: blur(20px) saturate(1.4);
		}
	}

	@media (prefers-reduced-transparency: reduce) {
		.light::before {
			display: none;
		}

		.controls {
			background: var(--color-surface);
		}
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2) var(--space-4);
	}

	/* Rarely changed settings step back */
	.minor {
		padding-top: var(--space-2);
		border-top: 1px solid rgb(255 255 255 / 0.1);
		font-size: var(--text-s);
	}

	.button {
		background: rgb(255 255 255 / 0.06);
	}

	.button.primary {
		min-width: 9rem;
		min-height: 48px;
		border-radius: var(--radius-pill);
		background: var(--color-accent);
		font-size: var(--text-l);
	}

	.stop {
		border-radius: var(--radius-pill);
	}

	.button svg {
		flex-shrink: 0;
		width: 1rem;
		height: 1rem;
		fill: currentColor;
	}

	.choice {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}

	.choice-label {
		color: var(--color-text-secondary);
		font-size: var(--text-s);
	}

	.segments {
		display: flex;
		border: 1px solid var(--color-control-line);
		border-radius: 10px;
		background: rgb(0 0 0 / 0.25);
	}

	.option {
		position: relative;
		isolation: isolate;
		flex: 1;
		min-height: 42px;
		padding: 0 var(--space-3);
		border: none;
		background: none;
		/* Safari on iPad does not use the page's text colour for buttons */
		color: var(--color-text);
		font: inherit;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}

	/* The visible pill is smaller than the touch target */
	.option::before {
		content: '';
		position: absolute;
		inset: 3px;
		z-index: -1;
		border-radius: 7px;
		transition: background-color var(--duration-fast) ease-out;
	}

	.option[aria-pressed='true'] {
		color: var(--color-on-selected);
	}

	.option[aria-pressed='true']::before {
		background: var(--color-selected);
	}

	.option:focus-visible {
		z-index: 1;
		border-radius: 10px;
		outline-offset: 1px;
	}

	.option:disabled,
	.switch:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	.switch {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		min-height: 44px;
		padding: 0 var(--space-1);
		border: none;
		border-radius: var(--radius-s);
		background: none;
		color: var(--color-text);
		font: inherit;
		text-align: start;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}

	.switch-track {
		position: relative;
		flex-shrink: 0;
		width: 2.375rem;
		height: 1.375rem;
		border: 1px solid var(--color-control-line);
		border-radius: var(--radius-pill);
		background: rgb(0 0 0 / 0.25);
		transition: background-color var(--duration-fast) ease-out;
	}

	.switch-track::after {
		content: '';
		position: absolute;
		top: 3px;
		left: 3px;
		width: 14px;
		height: 14px;
		border-radius: 50%;
		background: var(--color-text-secondary);
		transition: translate var(--duration-fast) ease-out;
	}

	.switch[aria-checked='true'] .switch-track {
		border-color: var(--color-selected);
		background: var(--color-selected);
	}

	.switch[aria-checked='true'] .switch-track::after {
		background: var(--color-on-selected);
		translate: 1rem;
	}

	.volume {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		min-height: 44px;
	}

	.volume input {
		width: 6rem;
		min-height: 24px;
		accent-color: var(--color-selected);
	}

	@media (hover: hover) {
		.option:not(:disabled, [aria-pressed='true']):hover::before {
			background: rgb(255 255 255 / 0.1);
		}

		.button:not(.primary, :disabled):hover {
			background: rgb(255 255 255 / 0.14);
		}
	}

	/* Dock: transport in the middle, like on a player */
	.spread {
		justify-content: space-between;
	}

	@media (min-width: 700px) {
		.transport {
			flex-wrap: nowrap;
		}
	}

	/* Bar with little room: all settings flow in one block instead of two groups */
	@container controls (max-width: 860px) {
		.bar {
			flex-flow: row wrap;
			align-items: center;
			gap: var(--space-2) var(--space-4);
		}

		.bar .row {
			display: contents;
		}

		.bar .switch,
		.bar .volume,
		.bar .option {
			font-size: var(--text-s);
		}

		.bar .option {
			padding: 0 0.6rem;
		}

		.bar .primary {
			min-width: 8.5rem;
			font-size: var(--text-m);
		}

		.bar .stop {
			padding: 0 var(--space-3);
		}
	}

	/* Column: one setting per line, labels above */
	.column .choice {
		flex-direction: column;
		align-items: stretch;
		gap: var(--space-1);
	}

	.column .split {
		justify-content: space-between;
	}

	.column-minor {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--space-1);
	}

	.column .volume input {
		flex: 1;
		min-width: 0;
	}
</style>
