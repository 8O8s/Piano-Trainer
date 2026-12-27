<script>
	/** Structure «Cockpit»: stages as a rail on the left, compact control bar above the roll. */
	let { header, stages, done, status, controls, wait, instrument, legend, hints } = $props();
</script>

{@render header()}
<div class="cockpit">
	<div class="rail">{@render stages('list')}</div>
	<section class="player" aria-label="Übungsbereich">
		{@render done()}
		{@render controls('bar')}
		<div>
			{@render instrument()}
			{@render legend()}
		</div>
		<div class="below">
			{@render wait()}
			{@render status()}
		</div>
		{@render hints()}
	</section>
</div>

<style>
	.cockpit {
		--roll-height: clamp(220px, calc(100dvh - 480px), 560px);
		--keyboard-height: 124px;
		--wait-space: 13rem; /* keeps the wait mode panel in view below the keys */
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

	@media (min-width: 900px) {
		.cockpit {
			grid-template-columns: 13rem minmax(0, 1fr);
			align-items: start;
		}

		.rail {
			--stages-max-height: calc(100dvh - 9rem);
			position: sticky;
			top: 5rem;
		}
	}
</style>
