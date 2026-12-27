<script>
	import { page } from '$app/state';
	import '#lib/styles/tokens.css';
	import '#lib/styles/base.css';
	import favicon from '#lib/assets/favicon.svg';
	import Navbar from '#lib/components/Navbar.svelte';

	let { children } = $props();

	// The practice page is the dark «Bühne», all other pages are light «Notenpapier»
	const onStage = $derived(page.route.id === '/songs/[id]' && !page.error);
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="world" class:world-stage={onStage}>
	<Navbar />

	<main>
		{@render children()}
	</main>
</div>

<style>
	.world {
		min-height: 100vh;
		min-height: 100dvh;
		background: var(--color-bg);
		color: var(--color-text);
	}

	/* Faint light from above, like a lamp over the stage */
	.world-stage {
		background: radial-gradient(70rem 26rem at 50% -8rem, var(--stage-light), transparent) no-repeat
			var(--color-bg);
	}

	main {
		max-width: var(--content-width);
		margin: 0 auto;
		padding: var(--space-6) max(var(--space-5), env(safe-area-inset-right))
			max(var(--space-6), env(safe-area-inset-bottom))
			max(var(--space-5), env(safe-area-inset-left));
	}

	.world-stage main {
		padding-top: var(--space-4);
	}

	main :global(h1) {
		margin: 0 0 var(--space-4);
		font-family: var(--font-title);
		font-size: var(--text-2xl);
		font-weight: normal;
		line-height: 1.2;
		letter-spacing: -0.01em;
	}
</style>
