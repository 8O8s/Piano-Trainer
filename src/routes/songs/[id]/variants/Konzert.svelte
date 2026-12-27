<script>
	/** Structure «Konzert»: roll and keyboard across the full width, controls as a dock below. */
	let { header, stages, done, status, controls, wait, instrument, legend, hints } = $props();
</script>

{@render header()}
<section class="player konzert" aria-label="Übungsbereich">
	{@render done()}
	<div class="top">
		{@render stages('strip')}
		{@render status()}
	</div>
	<div>
		{@render instrument()}
		{@render legend()}
	</div>
	{@render controls('dock')}
	{@render wait()}
	{@render hints()}
</section>

<style>
	.konzert {
		--roll-height: clamp(200px, calc(100dvh - 552px), 560px);
		--keyboard-height: 116px;
		--wait-space: 21rem; /* dock and wait mode panel stay in view below the keys */
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}

	.top {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-3) var(--space-5);
		align-items: end;
	}

	@media (min-width: 900px) {
		.top {
			grid-template-columns: minmax(0, 1fr) auto;
		}
	}
</style>
