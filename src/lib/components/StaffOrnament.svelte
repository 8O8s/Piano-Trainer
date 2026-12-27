<script>
	/**
	 * Small decorative drawing: a few notes on five fine lines, in the current text colour.
	 * @type {{ animate?: boolean }}
	 */
	let { animate = false } = $props();

	// x, y and whether the stem points down
	const NOTES = [
		{ x: 34, y: 42, down: false },
		{ x: 66, y: 34, down: false },
		{ x: 98, y: 25, down: true },
		{ x: 130, y: 33, down: false },
		{ x: 162, y: 20, down: true },
		{ x: 194, y: 28, down: true }
	];
</script>

<svg class:animate viewBox="0 0 220 60" aria-hidden="true">
	<g class="lines">
		{#each [0, 1, 2, 3, 4] as i (i)}
			<path d="M0 {16 + i * 8}C50 {8 + i * 8} 90 {24 + i * 8} 140 {16 + i * 8}S200 {10 + i * 8} 220 {12 + i * 8}" />
		{/each}
	</g>
	{#each NOTES as { x, y, down }, i (x)}
		<g class="note" style:--i={i}>
			<ellipse cx={x} cy={y} rx="4.6" ry="3.3" transform="rotate(-20 {x} {y})" />
			<path d={down ? `M${x - 4.1} ${y + 1.4}v21` : `M${x + 4.1} ${y - 1.4}v-21`} />
		</g>
	{/each}
</svg>

<style>
	svg {
		display: block;
		width: 13.75rem;
		max-width: 100%;
		height: auto;
		overflow: visible;
	}

	.lines {
		fill: none;
		stroke: currentColor;
		stroke-width: 0.75;
		opacity: 0.45;
	}

	.note ellipse {
		fill: currentColor;
	}

	.note path {
		stroke: currentColor;
		stroke-width: 1.2;
	}

	/* Only for a rare moment (whole song learnt): the notes appear one after the other */
	@media (prefers-reduced-motion: no-preference) {
		.animate .note {
			animation: note-in 300ms var(--ease-out) both;
			animation-delay: calc(var(--i) * 100ms + 150ms);
		}
	}

	@keyframes note-in {
		from {
			opacity: 0;
			transform: translateY(12px);
		}
	}
</style>
