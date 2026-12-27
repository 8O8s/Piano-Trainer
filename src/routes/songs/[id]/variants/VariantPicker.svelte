<script>
	/** Temporary switcher for the design variants of issue #34; removed after the choice. */
	import { goto } from '$app/navigation';
	import { page } from '$app/state';

	const { variants, active, children } = $props();
	let hidden = $state(false);

	/** @param {string} id */
	function show(id) {
		const url = new URL(page.url);
		url.searchParams.set('__variant', id);
		goto(url, { replace: true, reset: false });
	}

	/** @param {KeyboardEvent} event */
	function onKeydown(event) {
		if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)
			return;
		const target = event.target instanceof Element ? event.target : null;
		if (target?.closest('input, textarea, select, [contenteditable], [tabindex="0"]')) return;
		if (event.key.toLowerCase() === 'h') {
			hidden = !hidden;
			return;
		}
		const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
		if (!step) return;
		event.preventDefault();
		const index = variants.findIndex((/** @type {{ id: string }} */ v) => v.id === active);
		show(variants[(index + step + variants.length) % variants.length].id);
	}
</script>

<svelte:window onkeydown={onKeydown} />

<div class="variant-page">
	<div class="variant-layout" class:solo={hidden}>
		{#if !hidden}
			<nav class="variant-picker" aria-label="Varianten">
				<div class="variant-picker-group" role="group" aria-labelledby="variants-structure">
					<span class="variant-picker-heading" id="variants-structure">Struktur</span>
					{#each variants as variant (variant.id)}
						<button
							type="button"
							data-variant={variant.id}
							aria-pressed={variant.id === active}
							onclick={() => show(variant.id)}>{variant.label}</button
						>
					{/each}
				</div>
			</nav>
			<div class="variant-picker-select">
				<select
					aria-label="Variante"
					value={active}
					onchange={(event) => show(event.currentTarget.value)}
				>
					<optgroup label="Struktur">
						{#each variants as variant (variant.id)}
							<option value={variant.id}>{variant.label}</option>
						{/each}
					</optgroup>
				</select>
				<svg
					aria-hidden="true"
					viewBox="0 0 16 16"
					width="12"
					height="12"
					fill="none"
					stroke="currentColor"
					stroke-width="1.5"
					stroke-linecap="round"
					stroke-linejoin="round"><path d="m4 6 4 4 4-4" /></svg
				>
			</div>
		{/if}
		<div class="variant-stage">{@render children()}</div>
	</div>
</div>

<style>
	/* Deliberately outside the design system, so it does not become part of what is judged */
	.variant-page {
		container: variant-page / inline-size;
	}

	.variant-layout {
		display: flex;
		flex-direction: column;
		gap: 16px;
		max-width: 1392px;
		margin-inline: auto;
	}

	.variant-stage {
		min-width: 0;
	}

	.variant-picker {
		all: unset;
		display: none;
		flex-direction: column;
		gap: 16px;
		max-height: calc(100dvh - 48px);
		overflow-y: auto;
		scrollbar-width: none;
		padding: 6px;
		border-radius: 14px;
		background: rgb(20 20 20 / 0.92);
		box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.1);
		font:
			13px/1 system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
		user-select: none;
	}

	.variant-picker-group {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.variant-picker-heading {
		padding: 4px 10px 6px;
		font: inherit;
		color: rgb(255 255 255 / 0.54);
	}

	.variant-picker button {
		all: unset;
		flex: none;
		padding: 8px 10px;
		border-radius: 8px;
		font: inherit;
		color: rgb(255 255 255 / 0.6);
		cursor: pointer;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		transition:
			color 200ms ease-out,
			font-weight 200ms ease-out;
	}

	.variant-picker button:hover {
		color: rgb(255 255 255 / 0.85);
	}

	.variant-picker button[aria-pressed='true'] {
		background: rgb(255 255 255 / 0.14);
		color: rgb(255 255 255);
		font-weight: 500;
	}

	.variant-picker button:focus-visible,
	.variant-picker-select select:focus-visible {
		outline: 2px solid #fff;
		outline-offset: 2px;
	}

	.variant-picker-select {
		position: relative;
		align-self: flex-start;
		max-width: 100%;
		color: rgb(255 255 255);
	}

	.variant-picker-select select {
		all: unset;
		box-sizing: border-box;
		max-width: 100%;
		padding: 10px 36px 10px 16px;
		border-radius: 999px;
		background: rgb(20 20 20 / 0.92);
		box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.1);
		font:
			500 13px/1 system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
		cursor: pointer;
	}

	.variant-picker-select svg {
		position: absolute;
		top: 50%;
		right: 14px;
		translate: 0 -50%;
		pointer-events: none;
		color: rgb(255 255 255 / 0.6);
	}

	/* 208px list + 24px gap + 1392px page: on wide screens the list sits beside the piece */
	@media (min-width: 1700px) {
		.variant-page {
			margin-inline: calc(50% - 50vw + 24px);
		}
	}

	@container variant-page (min-width: 1624px) {
		.variant-layout:not(.solo) {
			display: grid;
			grid-template-columns: 208px 1392px;
			justify-content: center;
			gap: 24px;
			align-items: start;
			max-width: none;
		}

		.variant-picker {
			display: flex;
			position: sticky;
			top: 84px;
		}

		.variant-picker-select {
			display: none;
		}
	}
</style>
