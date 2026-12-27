<script>
	/** @type {{ done: number, total: number }} */
	let { done, total } = $props();

	const text = $derived(`${done} von ${total} ${total === 1 ? 'Etappe' : 'Etappen'}`);
	const percent = $derived(total > 0 ? Math.round((done / total) * 100) : 0);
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
		<div class="fill" class:complete={total > 0 && done === total} style="width: {percent}%"></div>
	</div>
	<span class="text">{text}</span>
</div>

<style>
	.progress {
		display: flex;
		align-items: center;
		/* Narrow lists put the text below the bar, so the bar keeps a useful width */
		flex-wrap: var(--progress-wrap, nowrap);
		gap: 0.2rem 0.6rem;
	}

	.bar {
		flex: 1 1 var(--progress-bar-width, 0);
		max-width: 12rem;
		height: 0.6rem;
		background: #fff;
		border: 1px solid #888;
		border-radius: 999px;
		overflow: hidden;
	}

	.fill {
		height: 100%;
		background: #6b8f7a;
	}

	.fill.complete {
		background: var(--color-accent);
	}

	.text {
		/* Optional, set by the parent to align several bars */
		min-width: var(--progress-text-width, auto);
		font-size: 0.95rem;
		white-space: nowrap;
	}
</style>
