<script>
	import { keyLayout, noteName } from '#lib/music.js';

	/**
	 * @typedef {Object} Props
	 * @property {number} from Lowest MIDI note
	 * @property {number} to Highest MIDI note
	 * @property {Map<number, { hand: 'right' | 'left', pale: boolean }>} [active] Sounding notes by MIDI number
	 * @property {Map<number, 'right' | 'wrong' | 'free'>} [pressed] Keys played by the user; «free» without evaluation
	 * @property {(midi: number) => void} [onpress] Makes the keys playable by click or tap
	 * @property {(midi: number) => void} [onrelease]
	 */

	/** @type {Props} */
	let { from, to, active = new Map(), pressed = new Map(), onpress, onrelease } = $props();

	const SYMBOLS = { right: '✓', wrong: '✗', free: '' };

	const layout = $derived(keyLayout(from, to));
	const whiteKeys = $derived(layout.keys.filter((k) => !k.black));
	const blackKeys = $derived(layout.keys.filter((k) => k.black));

	/** @param {number} x @param {number} width */
	const position = (x, width) =>
		`left: ${(x / layout.whiteCount) * 100}%; width: ${(width / layout.whiteCount) * 100}%;`;
</script>

{#snippet keyElement(/** @type {typeof layout.keys[number]} */ key)}
	{@const press = pressed.get(key.midi)}
	{@const classes = [
		'key',
		key.black ? 'black' : 'white',
		active.get(key.midi)?.hand,
		active.has(key.midi) && 'active',
		active.get(key.midi)?.pale && 'pale',
		press && `pressed-${press}`
	]}
	{#snippet content()}
		{#if press && SYMBOLS[press]}
			<span class="symbol" aria-hidden="true">{SYMBOLS[press]}</span>
		{/if}
		{#if key.midi % 12 === 0}
			<span class="label">{noteName(key.midi)}</span>
		{/if}
	{/snippet}
	{#if onpress}
		<!-- Pointer events react immediately and allow chords with several fingers;
		     click with detail 0 comes from the keyboard or a screen reader -->
		<button
			type="button"
			class={classes}
			style={position(key.x, key.width)}
			aria-label={noteName(key.midi)}
			onpointerdown={() => onpress(key.midi)}
			onpointerup={() => onrelease?.(key.midi)}
			onpointerleave={() => onrelease?.(key.midi)}
			onpointercancel={() => onrelease?.(key.midi)}
			onclick={(event) => {
				if (event.detail !== 0) return;
				onpress(key.midi);
				onrelease?.(key.midi);
			}}
		>
			{@render content()}
		</button>
	{:else}
		<div class={classes} style={position(key.x, key.width)}>{@render content()}</div>
	{/if}
{/snippet}

<div class="bed">
	<div
		class="keyboard"
		role={onpress ? 'group' : 'img'}
		aria-label="Klaviatur von {noteName(from)} bis {noteName(to)}"
	>
		{#each [...whiteKeys, ...blackKeys] as key (key.midi)}
			{@render keyElement(key)}
		{/each}
	</div>
</div>

<style>
	/* Light bed around the keys, so the black ones stand out from the dark stage */
	.bed {
		padding: 6px var(--instrument-inset) 10px;
		background: var(--keyboard-bed);
	}

	.keyboard {
		position: relative;
		height: var(--keyboard-height, clamp(100px, 15vw, 150px));
		-webkit-user-select: none;
		user-select: none;
	}

	.key {
		position: absolute;
		top: 0;
	}

	button.key {
		padding: 0;
		font: inherit;
		cursor: pointer;
		touch-action: manipulation;
		-webkit-tap-highlight-color: transparent;
	}

	button.black {
		border: none;
	}

	button.key:focus-visible {
		z-index: 2;
		outline: 3px solid var(--color-accent);
		outline-offset: -3px;
	}

	button.black:focus-visible {
		outline-color: var(--color-accent-text);
	}

	.white {
		height: 100%;
		background: linear-gradient(
			var(--key-white-shade),
			var(--key-white) 12%,
			var(--key-white) 88%,
			var(--key-white-shade) 96%
		);
		border: 1px solid var(--key-line);
		border-top: none;
		border-radius: 0 0 5px 5px;
		box-shadow: 0 2px 0 var(--key-white-edge);
	}

	.black {
		height: 62%;
		z-index: 1;
		background: linear-gradient(
			90deg,
			var(--key-black-shade),
			var(--key-black-light) 16%,
			var(--key-black) 32%,
			var(--key-black) 70%,
			var(--key-black-shade)
		);
		border-radius: 0 0 4px 4px;
		box-shadow:
			inset 0 -5px 0 var(--key-black-light),
			0 3px 4px rgb(0 0 0 / 0.45);
	}

	.label {
		position: absolute;
		bottom: 6px;
		left: 0;
		right: 0;
		text-align: center;
		font-size: 0.7rem;
		line-height: 1;
		color: var(--key-label);
	}

	.active.right {
		background: var(--hand-right-key);
	}

	.active.left {
		background: var(--hand-left-key);
	}

	/* The hand that is not being practised */
	.active.right.pale {
		background: var(--hand-right-key-pale);
	}

	.active.left.pale {
		background: var(--hand-left-key-pale);
	}

	/* Keys played by the user; the symbol repeats what the colour says */
	.key.pressed-free {
		background: var(--key-free);
	}

	.key.pressed-right {
		background: var(--key-right);
	}

	.key.pressed-wrong {
		background: var(--key-wrong);
	}

	/* Pressed keys sit slightly lower */
	.white.active,
	.white[class*='pressed-'] {
		box-shadow: 0 1px 0 var(--key-white-edge);
	}

	.black.active,
	.black[class*='pressed-'] {
		box-shadow: 0 1px 2px rgb(0 0 0 / 0.45);
	}

	.white.active:not(.pale) .label,
	.white[class*='pressed-'] .label {
		color: var(--key-on-played);
	}

	.symbol {
		position: absolute;
		bottom: 1.3rem;
		left: 0;
		right: 0;
		color: var(--key-on-played);
		font-size: 1.1rem;
		font-weight: bold;
		line-height: 1;
		text-align: center;
	}

	.black .symbol {
		bottom: 0.5rem;
	}
</style>
