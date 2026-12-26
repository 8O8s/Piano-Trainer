<script>
	import { keyLayout, noteName } from '#lib/music.js';

	/**
	 * @typedef {Object} Props
	 * @property {number} from Lowest MIDI note
	 * @property {number} to Highest MIDI note
	 * @property {Map<number, { hand: 'right' | 'left', pale: boolean }>} [active] Sounding notes by MIDI number
	 */

	/** @type {Props} */
	let { from, to, active = new Map() } = $props();

	const layout = $derived(keyLayout(from, to));
	const whiteKeys = $derived(layout.keys.filter((k) => !k.black));
	const blackKeys = $derived(layout.keys.filter((k) => k.black));

	/** @param {number} x @param {number} width */
	const position = (x, width) =>
		`left: ${(x / layout.whiteCount) * 100}%; width: ${(width / layout.whiteCount) * 100}%;`;
</script>

<div class="keyboard" role="img" aria-label="Klaviatur von {noteName(from)} bis {noteName(to)}">
	{#each whiteKeys as key (key.midi)}
		<div
			class="key white {active.get(key.midi)?.hand ?? ''}"
			class:active={active.has(key.midi)}
			class:pale={active.get(key.midi)?.pale}
			style={position(key.x, key.width)}
		>
			{#if key.midi % 12 === 0}
				<span class="label">{noteName(key.midi)}</span>
			{/if}
		</div>
	{/each}
	{#each blackKeys as key (key.midi)}
		<div
			class="key black {active.get(key.midi)?.hand ?? ''}"
			class:active={active.has(key.midi)}
			class:pale={active.get(key.midi)?.pale}
			style={position(key.x, key.width)}
		></div>
	{/each}
</div>

<style>
	.keyboard {
		position: relative;
		height: clamp(90px, 16vw, 150px);
		background: #222;
		border-radius: 0 0 6px 6px;
		overflow: hidden;
		user-select: none;
	}

	.key {
		position: absolute;
		top: 0;
		box-sizing: border-box;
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
</style>
