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
		padding: 0.05rem 0.5rem;
		border: 1px solid var(--status-offen-line);
		border-radius: var(--radius-pill);
		background: var(--status-offen-bg);
		color: var(--status-offen-text);
		font-size: var(--text-s);
		white-space: nowrap;
	}

	.status-am-ueben {
		border-color: var(--status-ueben-line);
		background: var(--status-ueben-bg);
		color: var(--status-ueben-text);
	}

	.status-kann-ich {
		border-color: var(--status-kann-line);
		background: var(--status-kann-bg);
		color: var(--status-kann-text);
	}

	.icon {
		font-weight: bold;
	}
</style>
