<script>
	/** Structure «Pult»: tall roll on the left, all controls in one column on the right. */
	let { header, stages, done, status, controls, wait, instrument, legend, hints } = $props();
</script>

{@render header()}
<section class="player pult" aria-label="Übungsbereich">
	<div class="view">
		{@render done()}
		<div>
			{@render instrument()}
			{@render legend()}
		</div>
	</div>
	<div class="below">
		{@render wait()}
		{@render status()}
	</div>
	<div class="desk">{@render controls('column')}</div>
	<div class="stage-area">
		{@render stages('grid')}
		{@render hints()}
	</div>
</section>

<style>
	.pult {
		--roll-height: clamp(260px, calc(100dvh - 380px), 720px);
		--keyboard-height: 132px;
		--wait-space: 14rem; /* keeps the wait mode panel in view below the keys */
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-4) var(--space-5);
	}

	.view,
	.stage-area {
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

	@media (min-width: 900px) {
		.pult {
			grid-template-columns: minmax(0, 1fr) 17.5rem;
			grid-template-rows: auto auto 1fr;
			align-items: start;
		}

		.desk {
			grid-column: 2;
			grid-row: 1 / span 3;
		}
	}
</style>
