<script>
	import { page } from '$app/state';

	const notFound = $derived(page.status === 404);
	// Own messages (e.g. «Song nicht gefunden») are shown; SvelteKit's English defaults are replaced
	const heading = $derived(
		notFound
			? page.error?.message && page.error.message !== 'Not Found'
				? page.error.message
				: 'Seite nicht gefunden'
			: 'Ein Fehler ist aufgetreten'
	);
</script>

<svelte:head>
	<title>{notFound ? 'Nicht gefunden' : 'Fehler'} – Piano-Trainer</title>
</svelte:head>

<h1>{heading}</h1>

{#if notFound}
	<p>Die gesuchte Seite oder der Song existiert nicht (mehr).</p>
{:else}
	<p>Bitte versuche es später nochmals.</p>
{/if}

<p><a href="/katalog">Zum Katalog</a></p>

<style>
	a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		color: var(--color-text);
	}
</style>
