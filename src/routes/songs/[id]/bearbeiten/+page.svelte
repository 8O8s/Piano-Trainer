<script>
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import CoverField from '#lib/components/CoverField.svelte';

	/** @type {import('./$types').PageProps} */
	let { data, form } = $props();

	const CONFIRM_DELETE = 'Diesen Song wirklich löschen? Der Lernfortschritt geht verloren.';
	const LICENSE_SUGGESTIONS = ['Public Domain', 'CC0', 'CC BY 4.0', 'CC BY-SA 4.0'];

	let saving = $state(false);
	let deleting = $state(false);
	let preparingCover = $state(false);
	/** @type {CoverField | undefined} */
	let coverField = $state();

	const imported = $derived(page.url.searchParams.has('importiert') && !form);
	// After a failed submit show what the user typed, otherwise the stored values
	const values = $derived(form?.values ?? data.song);
	const errors = $derived(form?.errors ?? {});
</script>

<svelte:head>
	<title>{data.song.title} bearbeiten – Piano-Trainer</title>
</svelte:head>

{#if imported}
	<p class="notice success" role="status">Song importiert</p>
{:else if form?.message}
	<p class="notice error" role="alert">{form.message}</p>
{/if}

<h1>Song bearbeiten</h1>
<p class="meta">
	{data.song.stageCount}
	{data.song.stageCount === 1 ? 'Etappe' : 'Etappen'} à 4 Takte
</p>

<form
	method="POST"
	action="?/save"
	enctype="multipart/form-data"
	novalidate
	use:enhance={({ formData }) => {
		coverField?.addTo(formData);
		saving = true;
		return async ({ update }) => {
			// On success this follows the redirect to the catalogue; on errors the typed values stay
			await update({ reset: false });
			saving = false;
		};
	}}
>
	<div class="field">
		<label for="title">Titel <span aria-hidden="true">*</span></label>
		<input
			id="title"
			name="title"
			type="text"
			required
			maxlength="200"
			value={values.title}
			aria-invalid={errors.title ? 'true' : undefined}
			aria-describedby={errors.title ? 'title-error' : undefined}
		/>
		{#if errors.title}
			<p id="title-error" class="field-error">{errors.title}</p>
		{/if}
	</div>

	<div class="field">
		<label for="composer">Komponist/Interpret</label>
		<input
			id="composer"
			name="composer"
			type="text"
			maxlength="200"
			value={values.composer}
			aria-invalid={errors.composer ? 'true' : undefined}
			aria-describedby={errors.composer ? 'composer-error' : undefined}
		/>
		{#if errors.composer}
			<p id="composer-error" class="field-error">{errors.composer}</p>
		{/if}
	</div>

	<CoverField
		bind:this={coverField}
		bind:busy={preparingCover}
		song={data.song}
		serverError={form?.coverError}
	/>

	<div class="field">
		<label for="source">Quelle (URL)</label>
		<input
			id="source"
			name="source"
			type="url"
			inputmode="url"
			placeholder="https://…"
			value={values.source}
			aria-invalid={errors.source ? 'true' : undefined}
			aria-describedby={errors.source ? 'source-error' : undefined}
		/>
		{#if errors.source}
			<p id="source-error" class="field-error">{errors.source}</p>
		{/if}
	</div>

	<div class="field">
		<label for="license">Lizenz</label>
		<input
			id="license"
			name="license"
			type="text"
			list="license-suggestions"
			maxlength="200"
			value={values.license}
			aria-invalid={errors.license ? 'true' : undefined}
			aria-describedby={errors.license ? 'license-error' : undefined}
		/>
		<datalist id="license-suggestions">
			{#each LICENSE_SUGGESTIONS as license (license)}
				<option value={license}></option>
			{/each}
		</datalist>
		{#if errors.license}
			<p id="license-error" class="field-error">{errors.license}</p>
		{/if}
	</div>

	<div class="actions">
		<button class="primary" type="submit" disabled={saving || deleting || preparingCover}>
			{saving ? 'Wird gespeichert …' : 'Speichern'}
		</button>
		<a class="secondary" href="/katalog">Zum Katalog</a>
	</div>
</form>

<form
	class="danger-zone"
	method="POST"
	action="?/delete"
	use:enhance={({ cancel }) => {
		if (!confirm(CONFIRM_DELETE)) {
			cancel();
			return;
		}
		deleting = true;
		return async ({ update }) => {
			await update();
			deleting = false;
		};
	}}
>
	<button class="danger" type="submit" disabled={saving || deleting}>
		{deleting ? 'Wird gelöscht …' : 'Song löschen'}
	</button>
</form>

<style>
	.notice {
		padding: 0.75rem 1rem;
		font-size: 1.125rem;
	}

	.success {
		background: #e3f4ea;
		border-left: 4px solid var(--color-accent);
	}

	.error {
		background: #fdecee;
		border-left: 4px solid #b00020;
	}

	.meta {
		margin-top: -0.5rem;
		color: #555;
	}

	form {
		max-width: 40rem;
	}

	.field {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		margin-bottom: 1.25rem;
	}

	label {
		font-size: 1.05rem;
	}

	input {
		min-height: 44px;
		padding: 0.5rem 0.75rem;
		border: 1px solid #888;
		border-radius: 4px;
		/* 16px+ prevents iOS from zooming into the field */
		font: inherit;
		font-size: 1.05rem;
	}

	input:focus-visible {
		outline: 3px solid var(--color-accent);
		outline-offset: 1px;
	}

	input[aria-invalid='true'] {
		border-color: #b00020;
		border-width: 2px;
	}

	.field-error {
		margin: 0;
		color: #b00020;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 1rem;
	}

	button,
	.secondary {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 44px;
		padding: 0 1.25rem;
		border: none;
		font: inherit;
		font-size: 1.125rem;
		text-decoration: none;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}

	.primary {
		background: var(--color-accent);
		color: #fff;
	}

	.secondary {
		background: var(--color-surface);
		color: var(--color-text);
	}

	.danger-zone {
		margin-top: 2.5rem;
		padding-top: 1.5rem;
		border-top: 1px solid #ddd;
	}

	.danger {
		background: #fff;
		color: #b00020;
		border: 2px solid #b00020;
	}

	button:disabled {
		opacity: 0.6;
		cursor: progress;
	}

	button:focus-visible,
	.secondary:focus-visible {
		outline: 3px solid var(--color-text);
		outline-offset: 3px;
	}
</style>
