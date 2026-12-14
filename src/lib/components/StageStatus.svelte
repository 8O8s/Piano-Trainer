<script>
	import { STATUS_LABELS } from '#lib/music.js';

	/** @type {{ status: string }} */
	let { status } = $props();

	const ICONS = /** @type {Record<string, string>} */ ({
		offen: '○',
		'am-ueben': '◐',
		'kann-ich': '✓'
	});
</script>

<!-- Status is always written out; colour and icon are only additional cues -->
<span class="badge status-{status}">
	<span class="icon" aria-hidden="true">{ICONS[status] ?? '○'}</span>
	{STATUS_LABELS[status] ?? status}
</span>

<style>
	.badge {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		padding: 0.05rem 0.45rem;
		border: 1px solid var(--status-offen-border, #8a8a8a);
		border-radius: 3px;
		background: var(--status-offen-bg, #ededed);
		color: var(--status-offen-text, #333);
		font-size: 0.9rem;
		white-space: nowrap;
	}

	.status-am-ueben {
		border-color: var(--status-ueben-border, #c28a00);
		background: var(--status-ueben-bg, #fff3cd);
		color: var(--status-ueben-text, #5c4200);
	}

	.status-kann-ich {
		border-color: var(--status-kann-border, #0b7d45);
		background: var(--status-kann-bg, #e3f4ea);
		color: var(--status-kann-text, #0a5732);
	}

	.icon {
		font-weight: bold;
	}
</style>
