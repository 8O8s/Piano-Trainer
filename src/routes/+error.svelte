<script>
	import { page } from '$app/state';
	import StaffOrnament from '#lib/components/StaffOrnament.svelte';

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

<div class="ornament"><StaffOrnament /></div>
<h1>{heading}</h1>

{#if notFound}
	<p>Die gesuchte Seite oder der Song existiert nicht (mehr).</p>
{:else}
	<p>Bitte versuche es später nochmals.</p>
{/if}

<p><a class="button" href="/katalog">Zum Katalog</a></p>

<style>
	.ornament {
		margin: var(--space-5) 0;
		color: var(--color-text-secondary);
	}
</style>
