<script>
	/**
	 * Scale with one tick per stage, like on a ruler.
	 * @type {{ done: number, total: number }}
	 */
	let { done, total } = $props();

	const text = $derived(`${done} von ${total} ${total === 1 ? 'Etappe' : 'Etappen'}`);

	const MAX_TICKS = 40; // very long songs: ticks stand for equal shares instead of single stages
	const tickCount = $derived(Math.min(total, MAX_TICKS));
	// Rounded down, so only a finished song looks finished
	const doneTicks = $derived(total > 0 ? Math.floor((done / total) * tickCount) : 0);
</script>

<div class="progress">
	<div
		class="bar"
		role="progressbar"
		aria-valuemin="0"
		aria-valuemax={total}
		aria-valuenow={done}
		aria-valuetext={text}
		aria-label="Fortschritt"
	>
		{#each { length: tickCount } as _, i (i)}
			<span class="tick" class:done={i < doneTicks} class:next={i === doneTicks}></span>
		{/each}
	</div>
	<span class="text">{text}</span>
</div>

<style>
	.progress {
		display: flex;
		align-items: center;
		/* Narrow lists put the text below the scale, so the scale keeps a useful width */
		flex-wrap: var(--progress-wrap, nowrap);
		gap: 0.2rem 0.75rem;
	}

	.bar {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		flex: 1 1 var(--progress-bar-width, 0);
		max-width: 12rem;
		height: 1.25rem;
		border-bottom: 1px solid var(--color-control-line);
	}

	/* Learnt stages are taller, so the scale also reads without colour */
	.tick {
		position: relative;
		width: 2px;
		height: 40%;
		background: var(--color-control-line);
	}

	.tick.done {
		height: 80%;
		background: var(--color-accent-text);
	}

	/* Marker above the next stage to learn */
	.tick.next::before {
		content: '';
		position: absolute;
		bottom: calc(100% + 2px);
		left: 50%;
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--color-text);
		transform: translateX(-50%);
	}

	.text {
		/* Optional, set by the parent to align several scales */
		min-width: var(--progress-text-width, auto);
		color: var(--color-text-secondary);
		font-size: var(--text-s);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
</style>
