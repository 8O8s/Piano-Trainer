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

<div
	class="keyboard"
	role={onpress ? 'group' : 'img'}
	aria-label="Klaviatur von {noteName(from)} bis {noteName(to)}"
>
	{#each [...whiteKeys, ...blackKeys] as key (key.midi)}
		{@render keyElement(key)}
	{/each}
</div>

<style>
	.keyboard {
		position: relative;
		height: clamp(90px, 16vw, 150px);
		background: #222;
		border-radius: 0 0 6px 6px;
		overflow: hidden;
		-webkit-user-select: none;
		user-select: none;
	}

	.key {
		position: absolute;
		top: 0;
		box-sizing: border-box;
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

	.white {
		height: 100%;
		background: #fff;
		border: 1px solid #222;
		border-top: none;
		border-radius: 0 0 4px 4px;
	}

	.black {
		height: 62%;
		z-index: 1;
		background: #1a1a1a;
		border-radius: 0 0 3px 3px;
	}

	.label {
		position: absolute;
		bottom: 4px;
		left: 0;
		right: 0;
		text-align: center;
		font-size: 0.7rem;
		color: #666;
	}

	.active.right {
		background: var(--hand-right);
	}

	.active.left {
		background: var(--hand-left);
	}

	/* The hand that is not being practised */
	.active.right.pale {
		background: var(--hand-right-pale);
	}

	.active.left.pale {
		background: var(--hand-left-pale);
	}

	/* Keys played by the user; the symbol repeats what the colour says */
	.key.pressed-free {
		background: #8a8a8a;
	}

	.key.pressed-right {
		background: #0b7d45;
	}

	.key.pressed-wrong {
		background: #b00020;
	}

	.symbol {
		position: absolute;
		bottom: 1.2rem;
		left: 0;
		right: 0;
		color: #fff;
		font-size: 1.1rem;
		font-weight: bold;
		text-align: center;
	}

	.black .symbol {
		bottom: 0.4rem;
	}
</style>
