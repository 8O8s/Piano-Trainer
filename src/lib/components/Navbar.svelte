<script>
	import { page } from '$app/state';
	import logo from '#lib/assets/logo.svg';

	const links = [
		{ href: '/katalog', label: 'Katalog' },
		{ href: '/import', label: 'Import' }
	];

	/**
	 * A section counts as active for its own route and all sub-routes.
	 * @param {string} href
	 */
	function isActive(href) {
		const path = page.url.pathname;
		return path === href || path.startsWith(`${href}/`);
	}
</script>

<header class="navbar">
	<nav aria-label="Hauptnavigation">
		<a class="brand" href="/" aria-current={page.url.pathname === '/' ? 'page' : undefined}>
			<img src={logo} alt="" width="64" height="48" />
			<span>Piano-Trainer</span>
		</a>

		<ul>
			{#each links as link (link.href)}
				<li>
					<a
						class="nav-link"
						href={link.href}
						aria-current={isActive(link.href) ? 'page' : undefined}
					>
						{link.label}
					</a>
				</li>
			{/each}
		</ul>
	</nav>
</header>

<style>
	.navbar {
		position: sticky;
		top: 0;
		z-index: 10;
		background: var(--color-bg);
		border-bottom: 1px solid var(--color-line);
		/* Keep content clear of the iPad status bar / rounded corners */
		padding-top: env(safe-area-inset-top);
	}

	nav {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-4);
		/* The line below the bar belongs to --navbar-height */
		min-height: calc(var(--navbar-height) - 1px);
		max-width: var(--content-width);
		margin: 0 auto;
		padding: var(--space-2) max(var(--space-5), env(safe-area-inset-right)) var(--space-2)
			max(var(--space-5), env(safe-area-inset-left));
	}

	.brand {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		min-height: 44px;
		border-radius: var(--radius-s);
		color: var(--color-text);
		font-family: var(--font-title);
		font-size: var(--text-xl);
		text-decoration: none;
		white-space: nowrap;
	}

	.brand img {
		width: 44px;
		height: auto;
		flex-shrink: 0;
	}

	ul {
		display: flex;
		gap: var(--space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.nav-link {
		display: flex;
		align-items: center;
		/* Comfortable touch target for tablets */
		min-height: 44px;
		padding: 0 var(--space-4);
		border-radius: var(--radius-pill);
		color: var(--color-text);
		text-decoration: none;
		-webkit-tap-highlight-color: transparent;
		transition: background-color var(--duration-fast) ease-out;
	}

	.nav-link:active {
		background: var(--color-surface-raised);
	}

	/* Hover styling only on devices with a real pointer (not touch) */
	@media (hover: hover) {
		.nav-link:hover {
			background: var(--color-surface-raised);
		}
	}

	.nav-link[aria-current='page'] {
		background: var(--color-selected);
		color: var(--color-on-selected);
	}

	/* Narrow portrait tablets / split view: hide wordmark text if space is tight */
	@media (max-width: 540px) {
		.brand span {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip: rect(0 0 0 0);
		}
	}
</style>
